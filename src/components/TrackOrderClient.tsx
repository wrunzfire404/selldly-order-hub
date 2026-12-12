"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, CheckCircle2, Circle, PackageCheck } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { findDemoTrackedOrders } from "@/lib/demo-data";
import {
  ORDER_STATUSES,
  PAYMENT_BADGE_CLASSES,
  formatUSD,
} from "@/lib/format";
import type { TrackedOrder } from "@/types/database";

interface TrackOrderClientProps {
  initialQuery: string;
  initialOrders: TrackedOrder[];
}

export default function TrackOrderClient({
  initialQuery,
  initialOrders,
}: TrackOrderClientProps) {
  const [query, setQuery] = useState(initialQuery);
  const [orders, setOrders] = useState<TrackedOrder[]>(initialOrders);
  const [searched, setSearched] = useState(Boolean(initialQuery));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function runLookup(rawQuery: string) {
    setError(null);
    const trimmed = rawQuery.trim();
    if (!trimmed) {
      setError("Please enter an order ID or WhatsApp number.");
      return;
    }

    setLoading(true);
    try {
      // Check demo orders first so demo tracking always works
      const demoMatches = findDemoTrackedOrders(trimmed);
      if (demoMatches.length > 0) {
        setOrders(demoMatches);
        setSearched(true);
        return;
      }

      if (!isSupabaseConfigured()) {
        setOrders([]);
        setSearched(true);
        return;
      }

      const supabase = createClient();
      const { data, error: rpcError } = await supabase.rpc("track_order", {
        p_query: trimmed,
      });

      if (rpcError) {
        setError("Could not look up your order right now. Please try again.");
        return;
      }

      setOrders(Array.isArray(data) ? (data as TrackedOrder[]) : []);
      setSearched(true);
    } catch {
      setError("Network error while checking your order. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    await runLookup(query);
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-8 sm:py-12">
      <div className="text-center mb-6">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-green-50 text-[#16a34a] mb-3">
          <PackageCheck className="h-6 w-6" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
          Track your order
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Enter your order ID (e.g. ORD-20261211-001) or WhatsApp number.
        </p>
      </div>

      <form onSubmit={handleSearch} className="mb-6 space-y-2.5">
        <div className="relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Order ID or WhatsApp number..."
            className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-3 text-base text-slate-900 focus:border-[#16a34a] focus:outline-none focus:ring-1 focus:ring-[#16a34a]"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-[#16a34a] py-3.5 text-base font-semibold text-white hover:bg-[#15803d] disabled:opacity-60 transition-colors cursor-pointer"
        >
          {loading ? "Checking..." : "Track Order"}
        </button>

        <p className="text-center text-xs text-slate-500 pt-1">
          Try a demo lookup:{" "}
          <button
            type="button"
            onClick={() => {
              setQuery("ORD-DEMO-001");
              void runLookup("ORD-DEMO-001");
            }}
            className="font-mono font-semibold text-[#16a34a] hover:underline cursor-pointer"
          >
            ORD-DEMO-001
          </button>
        </p>
      </form>

      {error && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
          {error}
        </div>
      )}

      {searched && orders.length === 0 && !loading && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-xs">
          <p className="text-base font-semibold text-slate-900">Order not found</p>
          <p className="mt-1 text-sm text-slate-600">
            We couldn&apos;t find an order matching that ID or WhatsApp number. Please check and try again.
          </p>
        </div>
      )}

      <div className="space-y-4">
        {orders.map((order) => {
          const currentIndex = ORDER_STATUSES.indexOf(order.status);
          const dateLabel = new Date(order.created_at).toLocaleString("en-US", {
            dateStyle: "medium",
            timeStyle: "short",
          });

          return (
            <div
              key={order.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5 shadow-xs"
            >
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#16a34a]">
                    {order.store_name}
                  </p>
                  <p className="font-mono text-base font-bold text-slate-900 mt-0.5">
                    {order.invoice_number}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">{dateLabel}</p>
                </div>

                <div className="text-right">
                  <p className="text-lg font-bold text-slate-900">
                    {formatUSD(Number(order.total_amount))}
                  </p>
                  <span
                    className={`mt-1 inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold ${
                      PAYMENT_BADGE_CLASSES[order.payment_status ?? "Unpaid"]
                    }`}
                  >
                    {order.payment_status ?? "Unpaid"}
                  </span>
                </div>
              </div>

              {/* Simple Status Timeline */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
                  Order progress
                </p>
                <div className="grid grid-cols-4 gap-2">
                  {ORDER_STATUSES.map((step, idx) => {
                    const reached = idx <= currentIndex;
                    const isCurrent = idx === currentIndex;
                    return (
                      <div key={step} className="flex flex-col items-center text-center">
                        <div
                          className={`flex h-8 w-8 items-center justify-center rounded-full border ${
                            reached
                              ? "border-[#16a34a] bg-[#16a34a] text-white"
                              : "border-slate-300 bg-white text-slate-400"
                          }`}
                        >
                          {reached ? (
                            <CheckCircle2 className="h-4 w-4" />
                          ) : (
                            <Circle className="h-4 w-4" />
                          )}
                        </div>
                        <span
                          className={`mt-1.5 text-xs font-semibold ${
                            isCurrent
                              ? "text-[#16a34a]"
                              : reached
                              ? "text-slate-900"
                              : "text-slate-400"
                          }`}
                        >
                          {step}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Order Details */}
              <div className="border-t border-slate-100 pt-4 text-sm space-y-1.5">
                <p className="text-slate-700">
                  <span className="font-semibold text-slate-900">Buyer:</span>{" "}
                  {order.buyer_name}
                </p>
                <p className="text-slate-700">
                  <span className="font-semibold text-slate-900">Delivery:</span>{" "}
                  {order.delivery_method}
                </p>
              </div>

              {order.items && order.items.length > 0 && (
                <div className="border-t border-slate-100 pt-3 space-y-1.5 text-sm">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between">
                      <span className="text-slate-700">
                        {item.product_name} &times; {item.quantity}
                      </span>
                      <span className="font-medium text-slate-900">
                        {formatUSD(Number(item.subtotal))}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <p className="mt-8 text-center text-xs text-slate-400">
        <Link href="/" className="hover:underline">
          Powered by Selldly Order Hub
        </Link>
      </p>
    </div>
  );
}
