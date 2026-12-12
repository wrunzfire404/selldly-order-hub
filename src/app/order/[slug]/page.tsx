import { Suspense } from "react";
import { notFound } from "next/navigation";
import { createClient, isSupabaseConfiguredServer } from "@/lib/supabase/server";
import PublicOrderFormClient from "@/components/PublicOrderFormClient";
import type { PublicProduct } from "@/types/database";

interface OrderPageProps {
  params: Promise<{ slug: string }>;
}

async function OrderPageContent({ params }: OrderPageProps) {
  const { slug } = await params;

  if (!isSupabaseConfiguredServer()) {
    return (
      <div className="min-h-screen bg-white text-gray-900 flex items-center justify-center px-4">
        <div className="max-w-md rounded-xl border border-gray-200 p-6 text-center">
          <h1 className="text-xl font-bold">Supabase not configured</h1>
          <p className="mt-2 text-sm text-gray-600">
            Add <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
            <code className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to{" "}
            <code className="font-mono">.env.local</code> to load this store.
          </p>
        </div>
      </div>
    );
  }

  const supabase = await createClient();

  const { data: seller } = await supabase
    .from("sellers")
    .select("id, slug, store_name")
    .eq("slug", slug)
    .maybeSingle();

  if (!seller) {
    notFound();
  }

  // Only select public product fields (cost_price is private to seller)
  const { data: productsData } = await supabase
    .from("products")
    .select("id, seller_id, name, price, stock, active")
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
