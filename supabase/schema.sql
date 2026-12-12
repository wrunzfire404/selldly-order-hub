-- Selldly Order Hub v1 - Complete Supabase Schema, CRM, Invoices, Free-Tier Limit & Tracking
-- Run this SQL in your Supabase project's SQL Editor.

create extension if not exists "pgcrypto";

-- 1. Sellers table (linked 1:1 with auth.users.id)
create table if not exists public.sellers (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  slug text not null unique,
  store_name text not null,
  plan text not null default 'free' check (plan in ('free', 'monthly', 'lifetime')),
  created_at timestamptz not null default now()
);

alter table public.sellers add column if not exists plan text not null default 'free';

-- 2. Customers table (CRM, auto-populated on each order)
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.sellers(id) on delete cascade,
  name text not null,
  phone text not null,
  address text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (seller_id, phone)
);

create index if not exists customers_seller_id_idx on public.customers(seller_id);

-- 3. Products table
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.sellers(id) on delete cascade,
  name text not null,
  price numeric(10, 2) not null check (price >= 0),
  stock integer not null default 0 check (stock >= 0),
  cost_price numeric(10, 2) check (cost_price is null or cost_price >= 0),
  photo_url text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.products add column if not exists photo_url text;

create index if not exists products_seller_id_idx on public.products(seller_id);

-- 4. Orders table
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.sellers(id) on delete cascade,
  customer_id uuid references public.customers(id) on delete set null,
  invoice_number text,
  buyer_name text not null,
  buyer_phone text not null,
  buyer_address text not null,
  delivery_method text not null default 'Standard Delivery',
  notes text,
  total_amount numeric(10, 2) not null check (total_amount >= 0),
  status text not null default 'New' check (status in ('New', 'Paid', 'Shipped', 'Done')),
  payment_status text not null default 'Unpaid' check (payment_status in ('Unpaid', 'Paid')),
  created_at timestamptz not null default now()
);

alter table public.orders add column if not exists customer_id uuid references public.customers(id) on delete set null;
alter table public.orders add column if not exists invoice_number text;
alter table public.orders add column if not exists payment_status text not null default 'Unpaid';

create index if not exists orders_seller_id_created_at_idx on public.orders(seller_id, created_at desc);
create index if not exists orders_invoice_number_idx on public.orders(invoice_number);
create index if not exists orders_buyer_phone_idx on public.orders(buyer_phone);

-- 5. Order items table
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  price numeric(10, 2) not null check (price >= 0),
  cost_price numeric(10, 2) not null default 0 check (cost_price >= 0),
  quantity integer not null check (quantity > 0),
  subtotal numeric(10, 2) not null check (subtotal >= 0)
);

create index if not exists order_items_order_id_idx on public.order_items(order_id);

-- Row Level Security
alter table public.sellers enable row level security;
alter table public.customers enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Sellers policies
drop policy if exists "Public can view seller store info" on public.sellers;
create policy "Public can view seller store info"
  on public.sellers for select
  using (true);

drop policy if exists "Sellers can insert own profile" on public.sellers;
create policy "Sellers can insert own profile"
  on public.sellers for insert
  with check (auth.uid() = id);

drop policy if exists "Sellers can update own profile" on public.sellers;
create policy "Sellers can update own profile"
  on public.sellers for update
  using (auth.uid() = id);

-- Customers policies (sellers only)
drop policy if exists "Sellers can view own customers" on public.customers;
create policy "Sellers can view own customers"
  on public.customers for select
  using (auth.uid() = seller_id);

drop policy if exists "Sellers can insert own customers" on public.customers;
create policy "Sellers can insert own customers"
  on public.customers for insert
  with check (auth.uid() = seller_id);

drop policy if exists "Sellers can update own customers" on public.customers;
create policy "Sellers can update own customers"
  on public.customers for update
  using (auth.uid() = seller_id);

-- Products policies
drop policy if exists "Public can view active products" on public.products;
create policy "Public can view active products"
  on public.products for select
  using (active = true or auth.uid() = seller_id);

drop policy if exists "Sellers can insert own products" on public.products;
create policy "Sellers can insert own products"
  on public.products for insert
  with check (auth.uid() = seller_id);

drop policy if exists "Sellers can update own products" on public.products;
create policy "Sellers can update own products"
  on public.products for update
  using (auth.uid() = seller_id);

drop policy if exists "Sellers can delete own products" on public.products;
create policy "Sellers can delete own products"
  on public.products for delete
  using (auth.uid() = seller_id);

-- Orders policies (sellers only; anonymous buyers use place_order / track_order RPC)
drop policy if exists "Sellers can view own orders" on public.orders;
create policy "Sellers can view own orders"
  on public.orders for select
  using (auth.uid() = seller_id);

drop policy if exists "Sellers can update own orders" on public.orders;
create policy "Sellers can update own orders"
  on public.orders for update
  using (auth.uid() = seller_id);

-- Order items policies
drop policy if exists "Sellers can view own order items" on public.order_items;
create policy "Sellers can view own order items"
  on public.order_items for select
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id and o.seller_id = auth.uid()
    )
  );

-- Atomic order placement RPC for anonymous buyers
create or replace function public.place_order(
  p_seller_slug text,
  p_buyer_name text,
  p_buyer_phone text,
  p_buyer_address text,
  p_delivery_method text,
  p_notes text,
  p_items jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_seller_id uuid;
  v_store_name text;
  v_seller_plan text;
  v_monthly_count integer;
  v_customer_id uuid;
  v_order_id uuid;
  v_today_str text;
  v_seq integer;
  v_invoice_number text;
  v_total numeric(10, 2) := 0;
  v_item jsonb;
  v_product record;
  v_qty integer;
  v_subtotal numeric(10, 2);
  v_items_out jsonb := '[]'::jsonb;
begin
  if p_items is null or jsonb_array_length(p_items) = 0 then
    raise exception 'Please select at least one product.';
  end if;

  select id, store_name, coalesce(plan, 'free')
  into v_seller_id, v_store_name, v_seller_plan
  from public.sellers
  where slug = p_seller_slug;

  if v_seller_id is null then
    raise exception 'Store not found.';
  end if;

  -- Enforce Free tier limit (10 orders per calendar month)
  if v_seller_plan = 'free' then
    select count(*)
    into v_monthly_count
    from public.orders
    where seller_id = v_seller_id
      and created_at >= date_trunc('month', now() at time zone 'UTC');

    if v_monthly_count >= 10 then
      raise exception 'MONTHLY_ORDER_LIMIT_REACHED';
    end if;
  end if;

  if trim(coalesce(p_buyer_name, '')) = '' then
    raise exception 'Name is required.';
  end if;

  if trim(coalesce(p_buyer_phone, '')) = '' then
    raise exception 'WhatsApp / phone number is required.';
  end if;

  if trim(coalesce(p_buyer_address, '')) = '' then
    raise exception 'Delivery address is required.';
  end if;

  -- Upsert customer into CRM
  insert into public.customers (seller_id, name, phone, address, updated_at)
  values (
    v_seller_id,
    trim(p_buyer_name),
    trim(p_buyer_phone),
    trim(p_buyer_address),
    now()
  )
  on conflict (seller_id, phone) do update
    set name = excluded.name,
        address = excluded.address,
        updated_at = now()
  returning id into v_customer_id;

  -- Generate ORD-YYYYMMDD-001 style invoice number for today
  v_today_str := to_char(now() at time zone 'UTC', 'YYYYMMDD');
  select count(*) + 1
  into v_seq
  from public.orders
  where seller_id = v_seller_id
    and created_at >= date_trunc('day', now() at time zone 'UTC');

  v_invoice_number := 'ORD-' || v_today_str || '-' || lpad(v_seq::text, 3, '0');

  insert into public.orders (
    seller_id,
    customer_id,
    invoice_number,
    buyer_name,
    buyer_phone,
    buyer_address,
    delivery_method,
    notes,
    total_amount,
    status,
    payment_status
  )
  values (
    v_seller_id,
    v_customer_id,
    v_invoice_number,
    trim(p_buyer_name),
    trim(p_buyer_phone),
    trim(p_buyer_address),
    coalesce(nullif(trim(p_delivery_method), ''), 'Standard Delivery'),
    nullif(trim(coalesce(p_notes, '')), ''),
    0,
    'New',
    'Unpaid'
  )
  returning id into v_order_id;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := (v_item->>'quantity')::integer;
    if v_qty is null or v_qty <= 0 then
      raise exception 'Invalid quantity.';
    end if;

    select id, name, price, stock, coalesce(cost_price, 0) as cost_price, active
    into v_product
    from public.products
    where id = (v_item->>'product_id')::uuid
      and seller_id = v_seller_id
    for update;

    if not found or not v_product.active then
      raise exception 'One of the selected products is no longer available.';
    end if;

    if v_product.stock <= 0 then
      raise exception '% is sold out.', v_product.name;
    end if;

    if v_product.stock < v_qty then
      raise exception 'Only % left in stock for %.', v_product.stock, v_product.name;
    end if;

    v_subtotal := round((v_product.price * v_qty)::numeric, 2);
    v_total := v_total + v_subtotal;

    update public.products
    set stock = stock - v_qty
    where id = v_product.id;

    insert into public.order_items (
      order_id,
      product_id,
      product_name,
      price,
      cost_price,
      quantity,
      subtotal
    )
    values (
      v_order_id,
      v_product.id,
      v_product.name,
      v_product.price,
      v_product.cost_price,
      v_qty,
      v_subtotal
    );

    v_items_out := v_items_out || jsonb_build_object(
      'product_name', v_product.name,
      'price', v_product.price,
      'quantity', v_qty,
      'subtotal', v_subtotal
    );
  end loop;

  update public.orders
  set total_amount = v_total
  where id = v_order_id;

  return jsonb_build_object(
    'order_id', v_order_id,
    'invoice_number', v_invoice_number,
    'store_name', v_store_name,
    'total_amount', v_total,
    'items', v_items_out
  );
end;
$$;

grant execute on function public.place_order(text, text, text, text, text, text, jsonb) to anon, authenticated;

-- Public order tracking RPC (lookup by order UUID, invoice_number, or buyer phone)
create or replace function public.track_order(p_query text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_clean text := trim(coalesce(p_query, ''));
  v_digits text;
  v_results jsonb;
begin
  if v_clean = '' then
    return '[]'::jsonb;
  end if;

  v_digits := regexp_replace(v_clean, '\D', '', 'g');

  select coalesce(
    jsonb_agg(row_to_json(t) order by t.created_at desc),
    '[]'::jsonb
  )
  into v_results
  from (
    select
      o.id,
      coalesce(o.invoice_number, 'ORD-' || to_char(o.created_at at time zone 'UTC', 'YYYYMMDD') || '-001') as invoice_number,
      s.store_name,
      o.buyer_name,
      o.delivery_method,
      o.total_amount,
      o.status,
      o.payment_status,
      o.created_at,
      coalesce(
        (
          select jsonb_agg(
            jsonb_build_object(
              'product_name', oi.product_name,
              'quantity', oi.quantity,
              'price', oi.price,
              'subtotal', oi.subtotal
            )
          )
          from public.order_items oi
          where oi.order_id = o.id
        ),
        '[]'::jsonb
      ) as items
    from public.orders o
    join public.sellers s on s.id = o.seller_id
    where
      o.id::text ilike v_clean
      or upper(coalesce(o.invoice_number, '')) = upper(v_clean)
      or (length(v_digits) >= 4 and regexp_replace(o.buyer_phone, '\D', '', 'g') = v_digits)
    order by o.created_at desc
    limit 10
  ) t;

  return v_results;
end;
$$;

grant execute on function public.track_order(text) to anon, authenticated;
