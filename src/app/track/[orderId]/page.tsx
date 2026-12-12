import { Suspense } from "react";
import { createClient, isSupabaseConfiguredServer } from "@/lib/supabase/server";
import TrackOrderClient from "@/components/TrackOrderClient";
import { findDemoTrackedOrders } from "@/lib/demo-data";
import type { TrackedOrder } from "@/types/database";

interface TrackOrderPageProps {
  params: Promise<{ orderId: string }>;
}

async function TrackOrderContent({ params }: TrackOrderPageProps) {
  const { orderId } = await params;
  const decodedQuery = decodeURIComponent(orderId).trim();

  let initialOrders: TrackedOrder[] = [];

  if (decodedQuery && decodedQuery !== "lookup") {
    const demoMatches = findDemoTrackedOrders(decodedQuery);
    if (demoMatches.length > 0) {
      initialOrders = demoMatches;
    } else if (isSupabaseConfiguredServer()) {
      const supabase = await createClient();
      const { data } = await supabase.rpc("track_order", {
        p_query: decodedQuery,
      });
      if (Array.isArray(data)) {
        initialOrders = data as TrackedOrder[];
      }
    }
  }

  return (
    <main className="min-h-screen bg-slate-50/70 text-slate-900">
      <TrackOrderClient
        initialQuery={decodedQuery === "lookup" ? "" : decodedQuery}
        initialOrders={initialOrders}
      />
    </main>
  );
}

export default function TrackOrderPage({ params }: TrackOrderPageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white flex items-center justify-center text-sm text-gray-500">
          Loading order tracking...
        </div>
      }
    >
      <TrackOrderContent params={params} />
    </Suspense>
  );
}
