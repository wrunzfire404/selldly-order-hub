import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { requireSellerSession } from "@/lib/seller-session";
import DashboardNav from "@/components/DashboardNav";
import OrdersDashboardClient from "@/components/OrdersDashboardClient";
import type { Order } from "@/types/database";

async function DashboardContent() {
  const { seller } = await requireSellerSession();
  const supabase = await createClient();

  const { data: ordersData } = await supabase
    .from("orders")
    .select(
      "id, seller_id, customer_id, invoice_number, buyer_name, buyer_phone, buyer_address, delivery_method, notes, total_amount, status, payment_status, created_at, order_items(id, order_id, product_id, product_name, price, cost_price, quantity, subtotal)"
    )
    .eq("seller_id", seller.id)
    .order("created_at", { ascending: false });

  const orders = (ordersData ?? []) as Order[];

  return (
    <div className="min-h-screen bg-slate-50/60 text-slate-900 flex flex-col">
      <DashboardNav seller={seller} />
      <main className="flex-1">
        <OrdersDashboardClient seller={seller} initialOrders={orders} />
      </main>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white flex items-center justify-center text-sm text-gray-500">
          Loading dashboard...
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
