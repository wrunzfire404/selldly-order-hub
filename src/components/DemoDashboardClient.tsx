"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  BellRing,
  Check,
  Copy,
  ExternalLink,
  FileText,
  Lock,
  Printer,
  TrendingUp,
} from "lucide-react";
import {
  DEMO_CUSTOMERS,
  DEMO_ORDERS,
  DEMO_PRODUCTS,
  DEMO_SELLER,
} from "@/lib/demo-data";
import {
  PAYMENT_BADGE_CLASSES,
  STATUS_BADGE_CLASSES,
  computeOrderProfit,
  formatOrderInvoiceText,
  formatPaymentReminderText,
  formatUSD,
  getInvoiceNumber,
  getPaymentStatus,
} from "@/lib/format";
import type { Order } from "@/types/database";

type DemoTab = "orders" | "crm" | "products";

export default function DemoDashboardClient() {
  const [tab, setTab] = useState<DemoTab>("orders");
  const [selectedOrder, setSelectedOrder] = useState<Order>(DEMO_ORDERS[1]);
  const [copiedInvoice, setCopiedInvoice] = useState(false);
  const [copiedReminder, setCopiedReminder] = useState(false);

  const stats = useMemo(() => {
    const startOfToday = new Date("2026-12-12T00:00:00.000Z").getTime();
    const weekMs = startOfToday - 7 * 24 * 60 * 60 * 1000;

    let dailyOrders = 0;
    let dailyRev = 0;
    let dailyProfit = 0;
    let weeklyOrders = 0;
    let weeklyRev = 0;
    let weeklyProfit = 0;

    for (const o of DEMO_ORDERS) {
      const t = new Date(o.created_at).getTime();
      const rev = Number(o.total_amount);
      const profit = computeOrderProfit(o) ?? 0;
      if (t >= startOfToday) {
        dailyOrders += 1;
        dailyRev += rev;
        dailyProfit += profit;
      }
      if (t >= weekMs) {
        weeklyOrders += 1;
        weeklyRev += rev;
        weeklyProfit += profit;
      }
    }

    return {
      dailyOrders,
      dailyRev,
      dailyProfit,
      weeklyOrders,
      weeklyRev,
      weeklyProfit,
    };
  }, []);

  const selectedInvoiceNo = getInvoiceNumber(selectedOrder);
  const selectedPayment = getPaymentStatus(selectedOrder);

  async function copyDemoInvoice() {
    const text = formatOrderInvoiceText(selectedOrder, DEMO_SELLER.store_name);
    await navigator.clipboard.writeText(text);
    setCopiedInvoice(true);
    setTimeout(() => setCopiedInvoice(false), 2000);
  }

  async function copyDemoReminder() {
    const text = formatPaymentReminderText(selectedOrder);
    await navigator.clipboard.writeText(text);
    setCopiedReminder(true);
    setTimeout(() => setCopiedReminder(false), 2000);
  }

  return (
    <div className="min-h-screen bg-slate-50/60 text-slate-900 flex flex-col">
      {/* Demo Top Banner */}
      <div className="bg-amber-50 border-b border-amber-200 px-4 py-2.5 no-print">
        <div className="mx-auto max-w-6xl flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm">
          <p className="font-semibold text-amber-950">
            Demo data — Read-only seller dashboard preview ({DEMO_SELLER.store_name})
          </p>
          <div className="flex items-center gap-2">
            <Link
              href="/order/demo"
              className="inline-flex items-center gap-1 rounded-md border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100"
            >
              Open Demo Order Form
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/signup"
              className="inline-flex items-center rounded-md bg-[#16a34a] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#15803d]"
            >
              Start free
            </Link>
          </div>
        </div>
      </div>

      {/* Header */}
      <header className="border-b border-slate-200 bg-white no-print">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-5">
            <Link href="/" className="text-xl font-extrabold tracking-tight text-slate-900">
              Selldly<span className="text-[#16a34a]">.</span>
            </Link>
            <nav className="flex items-center gap-1">
              {[
                { key: "orders", label: "Orders & Recap" },
                { key: "crm", label: "Customer CRM" },
                { key: "products", label: "Products" },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setTab(t.key as DemoTab)}
                  className={`rounded-lg px-3 py-1.5 text-sm font-semibold cursor-pointer ${
                    tab === t.key
                      ? "bg-green-50 text-[#16a34a]"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </nav>
          </div>

          <Link
            href="/track/ORD-DEMO-001"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Demo Tracking
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 sm:px-6 py-8 flex-1">
        {tab === "orders" && (
          <>
            {/* Recap Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6 no-print">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Daily recap (Demo data)
                </p>
                <p className="mt-1.5 text-2xl font-bold text-[#16a34a]">
                  {formatUSD(stats.dailyRev)}
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  {stats.dailyOrders} orders &bull; Profit {formatUSD(stats.dailyProfit)}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Weekly recap (Demo data)
                </p>
                <p className="mt-1.5 text-2xl font-bold text-slate-900">
                  {formatUSD(stats.weeklyRev)}
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  {stats.weeklyOrders} orders &bull; Profit {formatUSD(stats.weeklyProfit)}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-700">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Low stock warning
                </div>
                <p className="mt-2 text-sm font-semibold text-slate-900">
                  Roasted Hojicha Latte Pack
                </p>
                <p className="mt-0.5 text-xs text-amber-700 font-medium">
                  Only 4 left in stock
                </p>
              </div>
            </div>

            {/* Orders List + Invoice Preview Split */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 space-y-3 no-print">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-slate-900">
                    5 Sample Orders (click to preview invoice)
                  </h2>
                  <span className="text-xs font-medium text-slate-500">Demo data</span>
                </div>

                {DEMO_ORDERS.map((order) => {
                  const inv = getInvoiceNumber(order);
                  const pay = getPaymentStatus(order);
                  const profit = computeOrderProfit(order) ?? 0;
                  const active = selectedOrder.id === order.id;

                  return (
                    <button
                      key={order.id}
                      type="button"
                      onClick={() => setSelectedOrder(order)}
                      className={`w-full text-left rounded-2xl border p-4 transition-all cursor-pointer ${
                        active
                          ? "border-[#16a34a] bg-green-50/40 ring-1 ring-[#16a34a]"
                          : "border-slate-200 bg-white hover:border-green-200"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-bold text-slate-900">
                              {inv}
                            </span>
                            <span
                              className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${STATUS_BADGE_CLASSES[order.status]}`}
                            >
                              {order.status}
                            </span>
                            <span
                              className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${PAYMENT_BADGE_CLASSES[pay]}`}
                            >
                              {pay}
                            </span>
                          </div>
                          <p className="mt-1 font-bold text-slate-900">
                            {order.buyer_name}
                          </p>
                          <p className="text-xs text-slate-500">
                            {order.buyer_phone} &bull; {order.delivery_method}
                          </p>
                        </div>

                        <div className="text-right">
                          <p className="font-bold text-slate-900">
                            {formatUSD(order.total_amount)}
                          </p>
                          <p className="text-xs font-semibold text-[#16a34a]">
                            Profit: {formatUSD(profit)}
                          </p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Right Column: Invoice & Payment Reminder Example */}
              <div className="lg:col-span-5">
                <div className="rounded-2xl border-2 border-slate-900 bg-white p-6 shadow-sm">
                  <div className="flex items-start justify-between border-b border-slate-200 pb-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#16a34a] flex items-center gap-1">
                        <FileText className="h-3.5 w-3.5" />
                        Invoice Example (Demo data)
                      </p>
                      <h3 className="text-xl font-bold text-slate-900 mt-1">
                        {DEMO_SELLER.store_name}
                      </h3>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-sm font-bold text-slate-900">
                        {selectedInvoiceNo}
                      </p>
                      <span
                        className={`mt-1 inline-block rounded-md border px-2 py-0.5 text-xs font-semibold ${PAYMENT_BADGE_CLASSES[selectedPayment]}`}
                      >
                        {selectedPayment}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 text-sm text-slate-700 space-y-1">
                    <p>
                      <span className="font-semibold text-slate-900">Buyer:</span>{" "}
                      {selectedOrder.buyer_name}
                    </p>
                    <p>
                      <span className="font-semibold text-slate-900">Address:</span>{" "}
                      {selectedOrder.buyer_address}
                    </p>
                  </div>

                  <div className="mt-4 border-t border-b border-slate-200 py-3 space-y-2 text-sm">
                    {(selectedOrder.order_items ?? []).map((item) => (
                      <div key={item.id} className="flex justify-between">
                        <span>
                          {item.product_name} &times; {item.quantity}
                        </span>
                        <span className="font-semibold">
                          {formatUSD(item.subtotal)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 flex items-center justify-between text-lg font-bold text-slate-900">
                    <span>Total</span>
                    <span className="text-[#16a34a]">
                      {formatUSD(selectedOrder.total_amount)}
                    </span>
                  </div>

                  <div className="mt-5 space-y-2 no-print">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#16a34a] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#15803d] cursor-pointer"
                      >
                        <Printer className="h-3.5 w-3.5" />
                        Download PDF
                      </button>
                      <button
                        type="button"
                        onClick={copyDemoInvoice}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
                      >
                        {copiedInvoice ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-[#16a34a]" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            Copy invoice text for WhatsApp
                          </>
                        )}
                      </button>
                    </div>

                    {selectedPayment === "Unpaid" && (
                      <button
                        type="button"
                        onClick={copyDemoReminder}
                        className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100 cursor-pointer"
                      >
                        {copiedReminder ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-[#16a34a]" />
                            Reminder copied
                          </>
                        ) : (
                          <>
                            <BellRing className="h-3.5 w-3.5" />
                            Copy payment reminder
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {tab === "crm" && (
          <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
            <div className="border-b border-slate-200 px-5 py-4 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">
                Customer CRM (Demo data)
              </h2>
              <span className="text-xs text-slate-500">Auto-saved from orders</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">WhatsApp / Phone</th>
                    <th className="px-4 py-3">Total orders</th>
                    <th className="px-4 py-3">Total spent</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {DEMO_CUSTOMERS.map((c) => (
                    <tr key={c.id}>
                      <td className="px-4 py-3.5 font-semibold text-slate-900">
                        {c.name}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-slate-600">
                        {c.phone}
                      </td>
                      <td className="px-4 py-3.5">{c.totalOrders}</td>
                      <td className="px-4 py-3.5 font-semibold text-[#16a34a]">
                        {formatUSD(c.totalSpent)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === "products" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-base font-bold text-slate-900">
                Sample Products (Demo data)
              </h2>
              <span className="text-xs text-slate-500 inline-flex items-center gap-1">
                <TrendingUp className="h-3.5 w-3.5 text-[#16a34a]" />
                HPP / cost price is private to seller
              </span>
            </div>
            {DEMO_PRODUCTS.map((p) => (
              <div
                key={p.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 flex items-center justify-between gap-4 shadow-xs"
              >
                <div className="flex items-center gap-3.5">
                  {p.photo_url && (
                    <img
                      src={p.photo_url}
                      alt={p.name}
                      className="h-14 w-14 rounded-xl border border-slate-200 object-cover"
                    />
                  )}
                  <div>
                    <h3 className="font-bold text-slate-900">{p.name}</h3>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-600">
                      <span className="font-semibold text-slate-900">
                        {formatUSD(p.price)}
                      </span>
                      <span>Stock: {p.stock}</span>
                      <span className="inline-flex items-center gap-1 text-slate-500">
                        <Lock className="h-3 w-3" />
                        Cost: {formatUSD(p.cost_price ?? 0)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
