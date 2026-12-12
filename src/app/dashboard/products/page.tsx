import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { requireSellerSession } from "@/lib/seller-session";
import DashboardNav from "@/components/DashboardNav";
import ProductsManagerClient from "@/components/ProductsManagerClient";
import type { Product } from "@/types/database";

async function ProductsContent() {
  const { seller } = await requireSellerSession();
  const supabase = await createClient();

  const { data: productsData } = await supabase
    .from("products")
    .select("id, seller_id, name, price, stock, cost_price, photo_url, active, created_at")
    .eq("seller_id", seller.id)
    .order("created_at", { ascending: false });

  const products = (productsData ?? []) as Product[];

  return (
    <div className="min-h-screen bg-slate-50/60 text-slate-900 flex flex-col">
      <DashboardNav seller={seller} />
      <main className="flex-1">
        <ProductsManagerClient seller={seller} initialProducts={products} />
      </main>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white flex items-center justify-center text-sm text-gray-500">
          Loading products...
        </div>
      }
    >
      <ProductsContent />
    </Suspense>
  );
}
