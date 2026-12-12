import { Suspense } from "react";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireSellerSession } from "@/lib/seller-session";
import DashboardNav from "@/components/DashboardNav";
import OrderDetailClient from "@/components/OrderDetailClient";
import type { Order } from "@/types/database";

interface OrderDetailPageProps {
  params: Promise<{ id: string }>;
}

async function OrderDetailContent({ params }: OrderDetailPageProps) {
  const { id } = await params;
  const { seller } = await requireSellerSession();
  const supabase = await createClient();

  const { data: orderData } = await supabase
    .from("orders")
    .select(
      "id, seller_id, customer_id, invoice_number, buyer_name, buyer_phone, buyer_address, delivery_method, notes, total_amount, status, payment_status, created_at, order_items(id, order_id, product_id, product_name, price, cost_price, quantity, subtotal)"
    )
    .eq("id", id)
    .eq("seller_id", seller.id)
    .maybeSingle();

  if (!orderData) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-slate-50/60 text-slate-900 flex flex-col">
      <DashboardNav seller={seller} />
      <main className="flex-1">
        <OrderDetailClient seller={seller} initialOrder={orderData as Order} />
      </main>
    </div>
  );
}

export default function OrderDetailPage({ params }: OrderDetailPageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white flex items-center justify-center text-sm text-gray-500">
          Loading order details...
        </div>
      }
    >
      <OrderDetailContent params={params} />
    </Suspense>
  );
}
