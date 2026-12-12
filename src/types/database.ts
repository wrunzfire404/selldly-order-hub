export type OrderStatus = "New" | "Paid" | "Shipped" | "Done";
export type PaymentStatus = "Unpaid" | "Paid";
export type SellerPlan = "free" | "monthly" | "lifetime";

export interface Seller {
  id: string;
  email: string;
  slug: string;
  store_name: string;
  plan?: SellerPlan;
  created_at?: string;
}

export interface Customer {
  id: string;
  seller_id: string;
  name: string;
  phone: string;
  address: string;
  created_at?: string;
  updated_at?: string;
}

export interface Product {
  id: string;
  seller_id: string;
  name: string;
  price: number;
  stock: number;
  cost_price: number | null;
  photo_url?: string | null;
  active: boolean;
  created_at?: string;
}

export interface PublicProduct {
  id: string;
  seller_id: string;
  name: string;
  price: number;
  stock: number;
  photo_url?: string | null;
  active: boolean;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  price: number;
  cost_price?: number | null;
  quantity: number;
  subtotal: number;
}

export interface Order {
  id: string;
  seller_id: string;
  customer_id?: string | null;
  invoice_number?: string | null;
  buyer_name: string;
  buyer_phone: string;
  buyer_address: string;
  delivery_method: string;
  notes: string | null;
  total_amount: number;
  status: OrderStatus;
  payment_status?: PaymentStatus;
  created_at: string;
  order_items?: OrderItem[];
}

export interface TrackedOrder {
  id: string;
  invoice_number: string;
  store_name: string;
  buyer_name: string;
  delivery_method: string;
  total_amount: number;
  status: OrderStatus;
  payment_status: PaymentStatus;
  created_at: string;
  items: Array<{
    product_name: string;
    quantity: number;
    price: number;
    subtotal: number;
  }>;
}
