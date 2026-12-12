import type { Order, Product, PublicProduct, Seller, TrackedOrder } from "@/types/database";
import type { CustomerSummary } from "@/components/CustomersListClient";

export const DEMO_SELLER: Seller = {
  id: "demo-seller-001",
  email: "demo@freshbakestudio.com",
  slug: "demo",
  store_name: "Fresh Bake Studio",
  plan: "monthly",
};

export const DEMO_PRODUCTS: Product[] = [
  {
    id: "demo-prod-1",
    seller_id: DEMO_SELLER.id,
    name: "Matcha Cookie Box (6 pcs)",
    price: 14.0,
    stock: 18,
    cost_price: 6.5,
    photo_url: "/demo/matcha-cookies.svg",
    active: true,
  },
  {
    id: "demo-prod-2",
    seller_id: DEMO_SELLER.id,
    name: "Roasted Hojicha Latte Pack",
    price: 12.5,
    stock: 4,
    cost_price: 5.0,
    photo_url: "/demo/hojicha-latte.svg",
    active: true,
  },
  {
    id: "demo-prod-3",
    seller_id: DEMO_SELLER.id,
    name: "French Butter Croissant (4 pcs)",
    price: 16.0,
    stock: 10,
    cost_price: 7.0,
    photo_url: "/demo/butter-croissant.svg",
    active: true,
  },
];

export const DEMO_PUBLIC_PRODUCTS: PublicProduct[] = DEMO_PRODUCTS.map(
  ({ id, seller_id, name, price, stock, photo_url, active }) => ({
    id,
    seller_id,
    name,
    price,
    stock,
    photo_url,
    active,
  })
);

const BASE_MS = Date.parse("2026-12-12T10:00:00.000Z");
const hoursAgo = (h: number) => new Date(BASE_MS - h * 60 * 60 * 1000).toISOString();

export const DEMO_ORDERS: Order[] = [
  {
    id: "demo-ord-1",
    seller_id: DEMO_SELLER.id,
    invoice_number: "ORD-DEMO-001",
    buyer_name: "Sarah Kim",
    buyer_phone: "+15550101122",
    buyer_address: "240 Maple Ave, Apt 4B, Austin, TX",
    delivery_method: "Express Delivery",
    notes: "Please ring doorbell",
    total_amount: 40.5,
    status: "Paid",
    payment_status: "Paid",
    created_at: hoursAgo(2),
    order_items: [
      {
        id: "doi-1",
        order_id: "demo-ord-1",
        product_id: "demo-prod-1",
        product_name: "Matcha Cookie Box (6 pcs)",
        price: 14.0,
        cost_price: 6.5,
        quantity: 2,
        subtotal: 28.0,
      },
      {
        id: "doi-2",
        order_id: "demo-ord-1",
        product_id: "demo-prod-2",
        product_name: "Roasted Hojicha Latte Pack",
        price: 12.5,
        cost_price: 5.0,
        quantity: 1,
        subtotal: 12.5,
      },
    ],
  },
  {
    id: "demo-ord-2",
    seller_id: DEMO_SELLER.id,
    invoice_number: "ORD-DEMO-002",
    buyer_name: "Daniel Reyes",
    buyer_phone: "+15550103344",
    buyer_address: "88 Pine Street, Seattle, WA",
    delivery_method: "Standard Delivery",
    notes: null,
    total_amount: 32.0,
    status: "New",
    payment_status: "Unpaid",
    created_at: hoursAgo(5),
    order_items: [
      {
        id: "doi-3",
        order_id: "demo-ord-2",
        product_id: "demo-prod-3",
        product_name: "French Butter Croissant (4 pcs)",
        price: 16.0,
        cost_price: 7.0,
        quantity: 2,
        subtotal: 32.0,
      },
    ],
  },
  {
    id: "demo-ord-3",
    seller_id: DEMO_SELLER.id,
    invoice_number: "ORD-DEMO-003",
    buyer_name: "Maya Patel",
    buyer_phone: "+15550105566",
    buyer_address: "19 Cedar Lane, Portland, OR",
    delivery_method: "Local Pickup",
    notes: "Pickup around 3 PM",
    total_amount: 26.5,
    status: "Shipped",
    payment_status: "Paid",
    created_at: hoursAgo(26),
    order_items: [
      {
        id: "doi-4",
        order_id: "demo-ord-3",
        product_id: "demo-prod-1",
        product_name: "Matcha Cookie Box (6 pcs)",
        price: 14.0,
        cost_price: 6.5,
        quantity: 1,
        subtotal: 14.0,
      },
      {
        id: "doi-5",
        order_id: "demo-ord-3",
        product_id: "demo-prod-2",
        product_name: "Roasted Hojicha Latte Pack",
        price: 12.5,
        cost_price: 5.0,
        quantity: 1,
        subtotal: 12.5,
      },
    ],
  },
  {
    id: "demo-ord-4",
    seller_id: DEMO_SELLER.id,
    invoice_number: "ORD-DEMO-004",
    buyer_name: "Sarah Kim",
    buyer_phone: "+15550101122",
    buyer_address: "240 Maple Ave, Apt 4B, Austin, TX",
    delivery_method: "Standard Delivery",
    notes: null,
    total_amount: 16.0,
    status: "Done",
    payment_status: "Paid",
    created_at: hoursAgo(52),
    order_items: [
      {
        id: "doi-6",
        order_id: "demo-ord-4",
        product_id: "demo-prod-3",
        product_name: "French Butter Croissant (4 pcs)",
        price: 16.0,
        cost_price: 7.0,
        quantity: 1,
        subtotal: 16.0,
      },
    ],
  },
  {
    id: "demo-ord-5",
    seller_id: DEMO_SELLER.id,
    invoice_number: "ORD-DEMO-005",
    buyer_name: "Lucas Chen",
    buyer_phone: "+15550107788",
    buyer_address: "412 Oak Blvd, San Jose, CA",
    delivery_method: "Express Delivery",
    notes: "Gift note: Happy Birthday!",
    total_amount: 42.0,
    status: "Done",
    payment_status: "Paid",
    created_at: hoursAgo(78),
    order_items: [
      {
        id: "doi-7",
        order_id: "demo-ord-5",
        product_id: "demo-prod-1",
        product_name: "Matcha Cookie Box (6 pcs)",
        price: 14.0,
        cost_price: 6.5,
        quantity: 3,
        subtotal: 42.0,
      },
    ],
  },
];

export const DEMO_CUSTOMERS: CustomerSummary[] = [
  {
    id: "demo-cust-1",
    name: "Sarah Kim",
    phone: "+15550101122",
    address: "240 Maple Ave, Apt 4B, Austin, TX",
    totalOrders: 2,
    totalSpent: 56.5,
    lastOrderDate: DEMO_ORDERS[0].created_at,
  },
  {
    id: "demo-cust-2",
    name: "Daniel Reyes",
    phone: "+15550103344",
    address: "88 Pine Street, Seattle, WA",
    totalOrders: 1,
    totalSpent: 32.0,
    lastOrderDate: DEMO_ORDERS[1].created_at,
  },
  {
    id: "demo-cust-3",
    name: "Maya Patel",
    phone: "+15550105566",
    address: "19 Cedar Lane, Portland, OR",
    totalOrders: 1,
    totalSpent: 26.5,
    lastOrderDate: DEMO_ORDERS[2].created_at,
  },
  {
    id: "demo-cust-4",
    name: "Lucas Chen",
    phone: "+15550107788",
    address: "412 Oak Blvd, San Jose, CA",
    totalOrders: 1,
    totalSpent: 42.0,
    lastOrderDate: DEMO_ORDERS[4].created_at,
  },
];

export function findDemoTrackedOrders(query: string): TrackedOrder[] {
  const clean = query.trim().toLowerCase();
  if (!clean) return [];
  const digits = clean.replace(/\D/g, "");

  return DEMO_ORDERS.filter((o) => {
    const inv = (o.invoice_number ?? "").toLowerCase();
    const phoneDigits = o.buyer_phone.replace(/\D/g, "");
    return (
      inv === clean ||
      o.id.toLowerCase() === clean ||
      (digits.length >= 4 && phoneDigits === digits)
    );
  }).map((o) => ({
    id: o.id,
    invoice_number: o.invoice_number ?? "ORD-DEMO-001",
    store_name: DEMO_SELLER.store_name,
    buyer_name: o.buyer_name,
    delivery_method: o.delivery_method,
    total_amount: o.total_amount,
    status: o.status,
    payment_status: o.payment_status ?? "Paid",
    created_at: o.created_at,
    items: (o.order_items ?? []).map((i) => ({
      product_name: i.product_name,
      quantity: i.quantity,
      price: i.price,
      subtotal: i.subtotal,
    })),
  }));
}
