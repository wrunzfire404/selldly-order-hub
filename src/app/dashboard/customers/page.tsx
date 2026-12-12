import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { requireSellerSession } from "@/lib/seller-session";
import DashboardNav from "@/components/DashboardNav";
import CustomersListClient, {
  type CustomerSummary,
} from "@/components/CustomersListClient";
import type { Customer, Order } from "@/types/database";

async function CustomersContent() {
  const { seller } = await requireSellerSession();
  const supabase = await createClient();

  const [{ data: customersData }, { data: ordersData }] = await Promise.all([
    supabase
      .from("customers")
      .select("id, seller_id, name, phone, address, created_at, updated_at")
      .eq("seller_id", seller.id),
    supabase
      .from("orders")
      .select("id, customer_id, buyer_name, buyer_phone, buyer_address, total_amount, created_at")
      .eq("seller_id", seller.id)
      .order("created_at", { ascending: false }),
  ]);

  const customers = (customersData ?? []) as Customer[];
  const orders = (ordersData ?? []) as Pick<
    Order,
    "id" | "customer_id" | "buyer_name" | "buyer_phone" | "buyer_address" | "total_amount" | "created_at"
  >[];

  const byPhone = new Map<string, CustomerSummary>();

  for (const c of customers) {
    byPhone.set(c.phone, {
      id: c.id,
      name: c.name,
      phone: c.phone,
      address: c.address,
      totalOrders: 0,
      totalSpent: 0,
      lastOrderDate: null,
    });
  }

  for (const o of orders) {
    let entry =
      customers.find((c) => c.id === o.customer_id)
        ? byPhone.get(customers.find((c) => c.id === o.customer_id)!.phone)
        : byPhone.get(o.buyer_phone);

    if (!entry) {
      entry = {
        id: `phone:${o.buyer_phone}`,
        name: o.buyer_name,
        phone: o.buyer_phone,
        address: o.buyer_address,
        totalOrders: 0,
        totalSpent: 0,
        lastOrderDate: null,
      };
      byPhone.set(o.buyer_phone, entry);
    }

    entry.totalOrders += 1;
    entry.totalSpent += Number(o.total_amount);
    if (
      !entry.lastOrderDate ||
      new Date(o.created_at).getTime() > new Date(entry.lastOrderDate).getTime()
    ) {
      entry.lastOrderDate = o.created_at;
    }
  }

  const summaries = Array.from(byPhone.values()).sort((a, b) => {
    const aTime = a.lastOrderDate ? new Date(a.lastOrderDate).getTime() : 0;
    const bTime = b.lastOrderDate ? new Date(b.lastOrderDate).getTime() : 0;
    return bTime - aTime;
  });

  return (
    <div className="min-h-screen bg-slate-50/60 text-slate-900 flex flex-col">
      <DashboardNav seller={seller} />
      <main className="flex-1">
        <CustomersListClient customers={summaries} />
      </main>
    </div>
  );
}

export default function CustomersPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white flex items-center justify-center text-sm text-gray-500">
          Loading customers...
        </div>
      }
    >
      <CustomersContent />
    </Suspense>
  );
}
