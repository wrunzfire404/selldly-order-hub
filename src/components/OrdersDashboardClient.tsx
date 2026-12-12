"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Copy,
  Check,
  Search,
  ExternalLink,
  ChevronRight,
  TrendingUp,
  ArrowUpRight,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  ORDER_STATUSES,
  PAYMENT_BADGE_CLASSES,
  STATUS_BADGE_CLASSES,
  computeOrderProfit,
  formatUSD,
  getInvoiceNumber,
  getPaymentStatus,
} from "@/lib/format";
import type { Order, OrderStatus, Product, Seller } from "@/types/database";

interface OrdersDashboardClientProps {
  seller: Seller;
  initialOrders: Order[];
  products: Product[];
}

type DateRangeFilter = "all" | "today" | "week" | "month" | "custom";

export default function OrdersDashboardClient({
  seller,
  initialOrders,
  products,
}: OrdersDashboardClientProps) {
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "All">("All");
  const [dateFilter, setDateFilter] = useState<DateRangeFilter>("all");
  const [customDate, setCustomDate] = useState("");
  const [search, setSearch] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const recapStats = useMemo(() => {
    const now = new Date();
    const startOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    ).getTime();
    const startOfWeek = startOfToday - 6 * 24 * 60 * 60 * 1000;
    const startOfMonth = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1);

    let ordersToday = 0;
    let revenueToday = 0;
    let profitToday = 0;
    let ordersWeekly = 0;
    let revenueWeekly = 0;
    let profitWeekly = 0;
    let ordersThisMonth = 0;

    const statusCounts: Record<OrderStatus, number> = {
      New: 0,
      Paid: 0,
      Shipped: 0,
      Done: 0,
    };

    const productTotals = new Map<
      string,
      { name: string; quantity: number; revenue: number }
    >();

    for (const o of orders) {
      const createdMs = new Date(o.created_at).getTime();
      const amount = Number(o.total_amount);
      const profit = computeOrderProfit(o) ?? 0;

      if (createdMs >= startOfToday) {
        ordersToday += 1;
        revenueToday += amount;
        profitToday += profit;
      }
      if (createdMs >= startOfWeek) {
        ordersWeekly += 1;
        revenueWeekly += amount;
        profitWeekly += profit;
      }
      if (createdMs >= startOfMonth) {
        ordersThisMonth += 1;
      }
      if (statusCounts[o.status] !== undefined) {
        statusCounts[o.status] += 1;
      }

      for (const item of o.order_items ?? []) {
        const existing = productTotals.get(item.product_name) ?? {
          name: item.product_name,
          quantity: 0,
          revenue: 0,
        };
        existing.quantity += item.quantity;
        existing.revenue += Number(item.subtotal);
        productTotals.set(item.product_name, existing);
      }
    }

    const topProducts = Array.from(productTotals.values())
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 3);

    return {
      ordersToday,
      revenueToday,
      profitToday,
      ordersWeekly,
      revenueWeekly,
      profitWeekly,
      ordersThisMonth,
      statusCounts,
      topProducts,
    };
  }, [orders]);

  const lowStockProducts = useMemo(() => {
    return products.filter((p) => p.active && p.stock <= 5);
  }, [products]);

  const isFreePlan = (seller.plan ?? "free") === "free";
  const monthlyLimitReached = isFreePlan && recapStats.ordersThisMonth >= 10;

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    const now = new Date();
    const startOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    ).getTime();

    return orders.filter((o) => {
      if (statusFilter !== "All" && o.status !== statusFilter) return false;

      if (dateFilter !== "all") {
        const created = new Date(o.created_at);
        const createdMs = created.getTime();
        if (dateFilter === "today" && createdMs < startOfToday) return false;
        if (
          dateFilter === "week" &&
          createdMs < startOfToday - 6 * 24 * 60 * 60 * 1000
        ) {
          return false;
        }
        if (
          dateFilter === "month" &&
          createdMs < startOfToday - 29 * 24 * 60 * 60 * 1000
        ) {
          return false;
        }
        if (dateFilter === "custom" && customDate) {
          const yyyy = created.getFullYear();
          const mm = String(created.getMonth() + 1).padStart(2, "0");
          const dd = String(created.getDate()).padStart(2, "0");
          if (`${yyyy}-${mm}-${dd}` !== customDate) return false;
        }
      }

      if (!q) return true;
      const invoiceNo = getInvoiceNumber(o).toLowerCase();
      return (
        o.buyer_name.toLowerCase().includes(q) ||
        o.buyer_phone.toLowerCase().includes(q) ||
        invoiceNo.includes(q) ||
        o.id.toLowerCase().includes(q)
      );
    });
  }, [orders, statusFilter, dateFilter, customDate, search]);

  async function handleStatusChange(orderId: string, newStatus: OrderStatus) {
    setError(null);
    setUpdatingId(orderId);
    const previous = orders;
    setOrders((curr) =>
      curr.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
    );

    try {
      const supabase = createClient();
      const { error: updateError } = await supabase
        .from("orders")
        .update({ status: newStatus })
        .eq("id", orderId)
        .eq("seller_id", seller.id);

      if (updateError) {
        setOrders(previous);
        setError("Could not update order status. Please try again.");
      }
    } catch {
      setOrders(previous);
      setError("Network error while updating order status.");
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleCopyOrderLink() {
    const fullUrl = `${window.location.origin}/order/${seller.slug}`;
    await navigator.clipboard.writeText(fullUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8">
      {/* Free Plan Usage / Upgrade Banner */}
      {isFreePlan && (
        <div
          className={`mb-6 rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            monthlyLimitReached
              ? "border-amber-300 bg-amber-50 text-amber-950"
              : "border-slate-200 bg-white text-slate-800"
          }`}
        >
          <div className="text-sm">
            {monthlyLimitReached ? (
              <p className="font-semibold">
                You reached the Free plan limit (10/10 orders this month). Buyers cannot place new orders until you upgrade.
              </p>
            ) : (
              <p>
                <span className="font-semibold">Free plan:</span>{" "}
                {recapStats.ordersThisMonth} / 10 orders used this month.
              </p>
            )}
          </div>
          <Link
            href="/upgrade"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#16a34a] px-4 py-2 text-xs font-semibold text-white hover:bg-[#15803d] shrink-0"
          >
            Upgrade ($9/mo or $79 lifetime)
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* Header + Shareable link */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{seller.store_name}</h1>
          <p className="text-sm text-slate-600">
            Daily &amp; weekly auto recap, profit tracking, and order management.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopyOrderLink}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#16a34a] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#15803d] transition-colors cursor-pointer"
          >
            {copiedLink ? (
              <>
                <Check className="h-4 w-4" />
                Link copied
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                Copy order link
              </>
            )}
          </button>
          <Link
            href={`/order/${seller.slug}`}
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50"
          >
            Open
            <ExternalLink className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* Auto Recap Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3 sm:gap-4 mb-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Daily total</p>
          <p className="mt-1.5 text-2xl font-bold text-[#16a34a]">
            {formatUSD(recapStats.revenueToday)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {recapStats.ordersToday} {recapStats.ordersToday === 1 ? "order" : "orders"} &bull; Profit {formatUSD(recapStats.profitToday)}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Weekly total</p>
          <p className="mt-1.5 text-2xl font-bold text-slate-900">
            {formatUSD(recapStats.revenueWeekly)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {recapStats.ordersWeekly} {recapStats.ordersWeekly === 1 ? "order" : "orders"} &bull; Profit {formatUSD(recapStats.profitWeekly)}
          </p>
        </div>

        {ORDER_STATUSES.map((status) => (
          <button
            key={status}
            type="button"
            onClick={() =>
              setStatusFilter((prev) => (prev === status ? "All" : status))
            }
            className={`text-left rounded-2xl border p-4 shadow-xs transition-all cursor-pointer ${
              statusFilter === status
                ? "border-[#16a34a] bg-green-50/70 ring-1 ring-[#16a34a]"
                : "border-slate-200 bg-white hover:border-green-200"
            }`}
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{status}</p>
            <p className="mt-1.5 text-2xl font-bold text-slate-900">
              {recapStats.statusCounts[status]}
            </p>
          </button>
        ))}
      </div>

      {/* Top Products & Low Stock Warning */}
      {(recapStats.topProducts.length > 0 || lowStockProducts.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="h-4 w-4 text-[#16a34a]" />
              <h2 className="text-sm font-bold text-slate-900">Top products</h2>
            </div>
            {recapStats.topProducts.length === 0 ? (
              <p className="text-xs text-slate-500">No product sales yet.</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {recapStats.topProducts.map((tp) => (
                  <li key={tp.name} className="flex items-center justify-between gap-2">
                    <span className="font-medium text-slate-800 truncate">{tp.name}</span>
                    <span className="text-xs font-semibold text-slate-600 shrink-0">
                      {tp.quantity} sold &bull; {formatUSD(tp.revenue)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-600" />
                <h2 className="text-sm font-bold text-slate-900">Low stock warning</h2>
              </div>
              <Link
                href="/dashboard/products"
                className="text-xs font-semibold text-[#16a34a] hover:underline"
              >
                Manage stock
              </Link>
            </div>
            {lowStockProducts.length === 0 ? (
              <p className="text-xs text-slate-500">All active products have healthy stock.</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {lowStockProducts.slice(0, 4).map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-2">
                    <span className="font-medium text-slate-800 truncate">{p.name}</span>
                    <span
                      className={`rounded-md px-2 py-0.5 text-xs font-semibold shrink-0 ${
                        p.stock === 0
                          ? "bg-red-50 text-red-700 border border-red-200"
                          : "bg-amber-50 text-amber-800 border border-amber-200"
                      }`}
                    >
                      {p.stock === 0 ? "Sold out" : `${p.stock} left`}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Search & Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-5">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setStatusFilter("All")}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium cursor-pointer ${
              statusFilter === "All"
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            All ({orders.length})
          </button>
          {ORDER_STATUSES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium cursor-pointer ${
                statusFilter === s
                  ? "bg-[#16a34a] text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {s} ({recapStats.statusCounts[s]})
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <select
            aria-label="Filter by date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value as DateRangeFilter)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-[#16a34a] focus:outline-none"
          >
            <option value="all">All dates</option>
            <option value="today">Today</option>
            <option value="week">Last 7 days</option>
            <option value="month">Last 30 days</option>
            <option value="custom">Pick a date</option>
          </select>

          {dateFilter === "custom" && (
            <input
              type="date"
              aria-label="Specific date"
              value={customDate}
              onChange={(e) => setCustomDate(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-[#16a34a] focus:outline-none"
            />
          )}

          <div className="relative w-full sm:w-64">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search buyer, phone, or ID..."
              className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 focus:border-[#16a34a] focus:outline-none focus:ring-1 focus:ring-[#16a34a]"
            />
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Orders Table */}
      {filteredOrders.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-base font-semibold text-slate-900">
            {orders.length === 0 ? "No orders yet" : "No matching orders"}
          </p>
          <p className="mt-1 text-sm text-slate-600">
            {orders.length === 0
              ? `Add your products and share /order/${seller.slug} on WhatsApp, Instagram, or TikTok.`
              : "Try clearing your search, status, or date filter."}
          </p>
          {orders.length === 0 && (
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/dashboard/products"
                className="rounded-lg bg-[#16a34a] px-4 py-2 text-sm font-semibold text-white hover:bg-[#15803d]"
              >
                Add products
              </Link>
              <button
                type="button"
                onClick={handleCopyOrderLink}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Copy order link
              </button>
            </div>
          )}
        </div>
      ) : (
        <>
          <div className="hidden md:block overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Buyer</th>
                  <th className="px-4 py-3">Items</th>
                  <th className="px-4 py-3">Total / Profit</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredOrders.map((order) => {
                  const invoiceNo = getInvoiceNumber(order);
                  const paymentStatus = getPaymentStatus(order);
                  const profit = computeOrderProfit(order);
                  const dateLabel = new Date(order.created_at).toLocaleString("en-US", {
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  });
                  const itemCount = (order.order_items ?? []).reduce(
                    (sum, i) => sum + i.quantity,
                    0
                  );

                  return (
                    <tr key={order.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3.5 align-top">
                        <Link
                          href={`/dashboard/orders/${order.id}`}
                          className="font-mono text-xs font-semibold text-slate-900 hover:text-[#16a34a]"
                        >
                          {invoiceNo}
                        </Link>
                        <div className="text-xs text-slate-500 mt-0.5">
                          {dateLabel}
                        </div>
                      </td>

                      <td className="px-4 py-3.5 align-top">
                        <Link
                          href={`/dashboard/orders/${order.id}`}
                          className="font-semibold text-slate-900 hover:text-[#16a34a]"
                        >
                          {order.buyer_name}
                        </Link>
                        <div className="text-xs text-slate-500">
                          {order.buyer_phone}
                        </div>
                      </td>

                      <td className="px-4 py-3.5 align-top text-slate-700">
                        {itemCount} {itemCount === 1 ? "item" : "items"}
                      </td>

                      <td className="px-4 py-3.5 align-top">
                        <div className="font-semibold text-slate-900">
                          {formatUSD(Number(order.total_amount))}
                        </div>
                        {profit !== null && (
                          <div className="text-xs font-medium text-[#16a34a]">
                            Profit: {formatUSD(profit)}
                          </div>
                        )}
                      </td>

                      <td className="px-4 py-3.5 align-top">
                        <span
                          className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold ${
                            PAYMENT_BADGE_CLASSES[paymentStatus]
                          }`}
                        >
                          {paymentStatus}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 align-top">
                        <select
                          aria-label={`Status for ${order.buyer_name}`}
                          value={order.status}
                          disabled={updatingId === order.id}
                          onChange={(e) =>
                            handleStatusChange(
                              order.id,
                              e.target.value as OrderStatus
                            )
                          }
                          className={`rounded-md border px-2 py-1 text-xs font-semibold focus:outline-none ${
                            STATUS_BADGE_CLASSES[order.status]
                          }`}
                        >
                          {ORDER_STATUSES.map((s) => (
                            <option key={s} value={s} className="bg-white text-slate-900">
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="px-4 py-3.5 align-top text-right">
                        <Link
                          href={`/dashboard/orders/${order.id}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          View
                          <ChevronRight className="h-3.5 w-3.5" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="md:hidden space-y-3">
            {filteredOrders.map((order) => {
              const invoiceNo = getInvoiceNumber(order);
              const paymentStatus = getPaymentStatus(order);
              const profit = computeOrderProfit(order);
              const dateLabel = new Date(order.created_at).toLocaleString("en-US", {
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              });

              return (
                <div
                  key={order.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3 shadow-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-mono text-xs font-semibold text-slate-500">
                        {invoiceNo}
                      </span>
                      <h3 className="text-base font-bold text-slate-900">
                        {order.buyer_name}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {order.buyer_phone} &bull; {dateLabel}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-base font-bold text-slate-900">
                        {formatUSD(Number(order.total_amount))}
                      </p>
                      {profit !== null && (
                        <p className="text-xs font-semibold text-[#16a34a]">
                          Profit: {formatUSD(profit)}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold ${
                          PAYMENT_BADGE_CLASSES[paymentStatus]
                        }`}
                      >
                        {paymentStatus}
                      </span>
                      <select
                        aria-label={`Status for ${order.buyer_name}`}
                        value={order.status}
                        disabled={updatingId === order.id}
                        onChange={(e) =>
                          handleStatusChange(
                            order.id,
                            e.target.value as OrderStatus
                          )
                        }
                        className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-slate-800"
                      >
                        {ORDER_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>

                    <Link
                      href={`/dashboard/orders/${order.id}`}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#16a34a] px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      Open
                      <ChevronRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
