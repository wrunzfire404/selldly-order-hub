import { Suspense } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient, isSupabaseConfiguredServer } from "@/lib/supabase/server";
import PublicOrderFormClient from "@/components/PublicOrderFormClient";
import { DEMO_PUBLIC_PRODUCTS, DEMO_SELLER } from "@/lib/demo-data";
import type { PublicProduct } from "@/types/database";

interface OrderPageProps {
  params: Promise<{ slug: string }>;
}

async function OrderPageContent({ params }: OrderPageProps) {
  const { slug } = await params;

  // Demo Store at /order/demo works without Supabase and never mixes with real seller data
  if (slug === "demo") {
    return (
      <main className="min-h-screen bg-slate-50/70 text-slate-900">
        <PublicOrderFormClient
          sellerSlug="demo"
          storeName={DEMO_SELLER.store_name}
          initialProducts={DEMO_PUBLIC_PRODUCTS}
          isDemo
        />
      </main>
    );
  }

  if (!isSupabaseConfiguredServer()) {
    const isDev = process.env.NODE_ENV === "development";
    return (
      <div className="min-h-screen bg-slate-50/70 text-slate-900 flex items-center justify-center px-4">
        <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-sm">
          <h1 className="text-xl font-bold text-slate-900">
            {isDev ? "Supabase not configured" : "Store temporarily unavailable"}
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            {isDev
              ? "Development notice: add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local."
              : "This order form is currently unavailable. Please try again shortly."}
          </p>
          <Link
            href="/order/demo"
            className="mt-5 inline-block rounded-lg bg-[#16a34a] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#15803d]"
          >
            Try demo store
          </Link>
        </div>
      </div>
    );
  }

  const supabase = await createClient();

  const { data: seller } = await supabase
    .from("sellers")
    .select("id, slug, store_name, plan")
    .eq("slug", slug)
    .maybeSingle();

  if (!seller) {
    notFound();
  }

  // Enforce Free tier 10 orders/month check
  let monthlyLimitReached = false;
  if ((seller.plan ?? "free") === "free") {
    const now = new Date();
    const startOfMonthIso = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)
    ).toISOString();

    const { count } = await supabase
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("seller_id", seller.id)
      .gte("created_at", startOfMonthIso);

    if ((count ?? 0) >= 10) {
      monthlyLimitReached = true;
    }
  }

  // Only select public product fields (cost_price is private to seller)
  const { data: productsData } = await supabase
    .from("products")
    .select("id, seller_id, name, price, stock, photo_url, active")
    .eq("seller_id", seller.id)
    .eq("active", true)
    .order("created_at", { ascending: true });

  const products = (productsData ?? []) as PublicProduct[];

  return (
    <main className="min-h-screen bg-slate-50/70 text-slate-900">
      <PublicOrderFormClient
        sellerSlug={seller.slug}
        storeName={seller.store_name}
        initialProducts={products}
        monthlyLimitReached={monthlyLimitReached}
      />
    </main>
  );
}

export default function PublicOrderPage({ params }: OrderPageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white flex items-center justify-center text-sm text-gray-500">
          Loading order form...
        </div>
      }
    >
      <OrderPageContent params={params} />
    </Suspense>
  );
}
