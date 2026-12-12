import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { requireSellerSession } from "@/lib/seller-session";
import DashboardNav from "@/components/DashboardNav";
import {
  PAYMENT_BADGE_CLASSES,
  STATUS_BADGE_CLASSES,
  formatUSD,
  getInvoiceNumber,
  getPaymentStatus,
} from "@/lib/format";
import type { Customer, Order } from "@/types/database";

interface CustomerDetailPageProps {
  params: Promise<{ id: string }>;
}

async function CustomerDetailContent({ params }: CustomerDetailPageProps) {
  const { id } = await params;
  const decodedId = decodeURIComponent(id);
  const { seller } = await requireSellerSession();
  const supabase = await createClient();

  let customer: Customer | null = null;
  let orders: Order[] = [];

  if (decodedId.startsWith("phone:")) {
    const phone = decodedId.slice("phone:".length);
    const { data: ordersData } = await supabase
      .from("orders")
      .select(
        "id, seller_id, customer_id, invoice_number, buyer_name, buyer_phone, buyer_address, delivery_method, notes, total_amount, status, payment_status, created_at, order_items(id, order_id, product_id, product_name, price, cost_price, quantity, subtotal)"
      )
      .eq("seller_id", seller.id)
      .eq("buyer_phone", phone)
      .order("created_at", { ascending: false });

    orders = (ordersData ?? []) as Order[];
    if (orders.length > 0) {
      customer = {
        id: decodedId,
        seller_id: seller.id,
        name: orders[0].buyer_name,
        phone: orders[0].buyer_phone,
        address: orders[0].buyer_address,
      };
    }
  } else {
    const { data: customerData } = await supabase
      .from("customers")
      .select("id, seller_id, name, phone, address, created_at, updated_at")
      .eq("id", decodedId)
      .eq("seller_id", seller.id)
      .maybeSingle();

    customer = (customerData as Customer) ?? null;

    if (customer) {
      const { data: ordersData } = await supabase
        .from("orders")
        .select(
          "id, seller_id, customer_id, invoice_number, buyer_name, buyer_phone, buyer_address, delivery_method, notes, total_amount, status, payment_status, created_at, order_items(id, order_id, product_id, product_name, price, cost_price, quantity, subtotal)"
        )
        .eq("seller_id", seller.id)
        .or(`customer_id.eq.${customer.id},buyer_phone.eq.${customer.phone}`)
        .order("created_at", { ascending: false });

      orders = (ordersData ?? []) as Order[];
    }
  }

  if (!customer) {
    notFound();
  }

  const totalSpent = orders.reduce((sum, o) => sum + Number(o.total_amount), 0);

  return (
    <div className="min-h-screen bg-slate-50/60 text-slate-900 flex flex-col">
      <DashboardNav seller={seller} />
      <main className="flex-1 mx-auto w-full max-w-4xl px-4 sm:px-6 py-8">
        <Link
          href="/dashboard/customers"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to customers
        </Link>

        {/* Customer Info Card */}
        <div className="rounded-xl border border-gray-200 bg-white p-6 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {customer.name}
              </h1>
              <p className="text-sm font-mono text-gray-600 mt-1">
                {customer.phone}
              </p>
              <p className="text-sm text-gray-600 mt-1">{customer.address}</p>
            </div>

            <div className="flex items-center gap-6">
              <div>
                <p className="text-xs font-medium text-gray-500">Total orders</p>
                <p className="text-xl font-bold text-gray-900">{orders.length}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500">Total spent</p>
                <p className="text-xl font-bold text-[#16a34a]">
                  {formatUSD(totalSpent)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Order History */}
        <h2 className="text-lg font-bold text-gray-900 mb-3">Order history</h2>

        {orders.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-600">
            No orders found for this customer.
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => {
              const invoiceNo = getInvoiceNumber(order);
              const paymentStatus = getPaymentStatus(order);
              const dateLabel = new Date(order.created_at).toLocaleString("en-US", {
                dateStyle: "medium",
                timeStyle: "short",
              });

              return (
                <Link
                  key={order.id}
                  href={`/dashboard/orders/${order.id}`}
                  className="block rounded-xl border border-gray-200 bg-white p-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-gray-900">
                          {invoiceNo}
                        </span>
                        <span
                          className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold ${
                            STATUS_BADGE_CLASSES[order.status]
                          }`}
                        >
                          {order.status}
                        </span>
                        <span
                          className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold ${
                            PAYMENT_BADGE_CLASSES[paymentStatus]
                          }`}
                        >
                          {paymentStatus}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">{dateLabel}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="font-bold text-gray-900">
                        {formatUSD(Number(order.total_amount))}
                      </span>
                      <ChevronRight className="h-4 w-4 text-gray-400" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

export default function CustomerDetailPage({ params }: CustomerDetailPageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white flex items-center justify-center text-sm text-gray-500">
          Loading customer history...
        </div>
      }
    >
      <CustomerDetailContent params={params} />
    </Suspense>
  );
}
