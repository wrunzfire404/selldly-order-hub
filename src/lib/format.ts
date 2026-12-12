import type { Order, OrderStatus, PaymentStatus } from "@/types/database";

export function formatUSD(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function slugifyStoreName(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function getInvoiceNumber(order: Pick<Order, "id" | "invoice_number" | "created_at">): string {
  if (order.invoice_number) {
    return order.invoice_number;
  }
  const d = new Date(order.created_at);
  const yyyy = d.getUTCFullYear();
  const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(d.getUTCDate()).padStart(2, "0");
  return `ORD-${yyyy}${mm}${dd}-001`;
}

export function getPaymentStatus(order: Pick<Order, "payment_status" | "status">): PaymentStatus {
  if (order.payment_status === "Paid" || order.payment_status === "Unpaid") {
    return order.payment_status;
  }
  return order.status === "New" ? "Unpaid" : "Paid";
}

export function computeOrderProfit(order: Order): number | null {
  if (!order.order_items || order.order_items.length === 0) {
    return null;
  }
  const totalCost = order.order_items.reduce((sum, item) => {
    const unitCost = Number(item.cost_price ?? 0);
    return sum + unitCost * item.quantity;
  }, 0);
  return Number(order.total_amount) - totalCost;
}

export function formatOrderInvoiceText(order: Order, storeName: string): string {
  const invoiceNo = getInvoiceNumber(order);
  const paymentStatus = getPaymentStatus(order);
  const dateStr = new Date(order.created_at).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  const itemLines = (order.order_items ?? [])
    .map(
      (item) =>
        `• ${item.product_name} x${item.quantity} (${formatUSD(Number(item.price))}) = ${formatUSD(Number(item.subtotal))}`
    )
    .join("\n");

  return [
    `*INVOICE ${invoiceNo}*`,
    `Store: ${storeName}`,
    `Date: ${dateStr}`,
    `Payment Status: ${paymentStatus}`,
    `Order Status: ${order.status}`,
    ``,
    `Buyer: ${order.buyer_name}`,
    `Phone: ${order.buyer_phone}`,
    `Address: ${order.buyer_address}`,
    `Delivery: ${order.delivery_method || "Standard Delivery"}`,
    order.notes ? `Notes: ${order.notes}` : null,
    ``,
    `Items:`,
    itemLines,
    ``,
    `*TOTAL: ${formatUSD(Number(order.total_amount))}*`,
  ]
    .filter((line) => line !== null)
    .join("\n");
}

export function formatPaymentReminderText(order: Order): string {
  const invoiceNo = getInvoiceNumber(order);
  const total = Number(order.total_amount).toFixed(2);
  return `Hi ${order.buyer_name}, just a reminder your order ${invoiceNo} for $${total} is still unpaid. Thank you!`;
}

export const ORDER_STATUSES: OrderStatus[] = ["New", "Paid", "Shipped", "Done"];

export const STATUS_BADGE_CLASSES: Record<OrderStatus, string> = {
  New: "bg-green-50 text-green-700 border-green-200",
  Paid: "bg-gray-100 text-gray-900 border-gray-300",
  Shipped: "bg-gray-100 text-gray-700 border-gray-200",
  Done: "bg-green-600 text-white border-green-600",
};

export const PAYMENT_BADGE_CLASSES: Record<PaymentStatus, string> = {
  Paid: "bg-green-50 text-[#16a34a] border-green-200",
  Unpaid: "bg-amber-50 text-amber-800 border-amber-200",
};
