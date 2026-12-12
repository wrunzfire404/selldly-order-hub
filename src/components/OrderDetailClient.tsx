"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Copy,
  FileText,
  Printer,
  BellRing,
  ExternalLink,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  ORDER_STATUSES,
  PAYMENT_BADGE_CLASSES,
  STATUS_BADGE_CLASSES,
  computeOrderProfit,
  formatOrderInvoiceText,
  formatPaymentReminderText,
  formatUSD,
  getInvoiceNumber,
  getPaymentStatus,
} from "@/lib/format";
import type { Order, PaymentStatus, Seller } from "@/types/database";

interface OrderDetailClientProps {
  seller: Seller;
  initialOrder: Order;
}

export default function OrderDetailClient({
  seller,
  initialOrder,
}: OrderDetailClientProps) {
  const [order, setOrder] = useState<Order>(initialOrder);
  const [showInvoice, setShowInvoice] = useState(false);
  const [saving, setSaving] = useState(false);
  const [copiedInvoice, setCopiedInvoice] = useState(false);
  const [copiedReminder, setCopiedReminder] = useState(false);
  const [copiedTrackLink, setCopiedTrackLink] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const invoiceNo = getInvoiceNumber(order);
  const paymentStatus = getPaymentStatus(order);
  const profit = computeOrderProfit(order);

  async function updateOrderFields(fields: Partial<Pick<Order, "status" | "payment_status">>) {
    setError(null);
    setSaving(true);
    const previous = order;
    setOrder((curr) => ({ ...curr, ...fields }));

    try {
      const supabase = createClient();
      const { error: updateError } = await supabase
        .from("orders")
        .update(fields)
        .eq("id", order.id)
        .eq("seller_id", seller.id);

      if (updateError) {
        setOrder(previous);
        setError(updateError.message);
      }
    } catch (err) {
      setOrder(previous);
      setError(err instanceof Error ? err.message : "Failed to update order.");
    } finally {
      setSaving(false);
    }
  }

  async function handleCopyWhatsAppInvoice() {
    const text = formatOrderInvoiceText(order, seller.store_name);
    await navigator.clipboard.writeText(text);
    setCopiedInvoice(true);
    setTimeout(() => setCopiedInvoice(false), 2000);
  }

  async function handleCopyPaymentReminder() {
    const text = formatPaymentReminderText(order);
    await navigator.clipboard.writeText(text);
    setCopiedReminder(true);
    setTimeout(() => setCopiedReminder(false), 2000);
  }

  async function handleCopyTrackLink() {
    const url = `${window.location.origin}/track/${encodeURIComponent(invoiceNo)}`;
    await navigator.clipboard.writeText(url);
    setCopiedTrackLink(true);
    setTimeout(() => setCopiedTrackLink(false), 2000);
  }

  function handleDownloadPDF() {
    setShowInvoice(true);
    setTimeout(() => {
      window.print();
    }, 50);
  }

  const createdDate = new Date(order.created_at).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-8">
      {/* Top back bar */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to orders
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyTrackLink}
            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
          >
            {copiedTrackLink ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#16a34a]" />
                Tracking link copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy tracking link
              </>
            )}
          </button>

          <Link
            href={`/track/${encodeURIComponent(invoiceNo)}`}
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
          >
            Buyer track page
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 no-print">
          {error}
        </div>
      )}

      {/* Order Header & Controls */}
      <div className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6 mb-6 no-print">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-sm font-bold text-gray-900">
                {invoiceNo}
              </span>
              <span
                className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold ${
                  STATUS_BADGE_CLASSES[order.status]
                }`}
              >
                {order.status}
              </span>
              <span
                className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold ${
                  PAYMENT_BADGE_CLASSES[paymentStatus]
                }`}
              >
                {paymentStatus}
              </span>
            </div>
            <p className="mt-1 text-xs text-gray-500">Placed {createdDate}</p>
          </div>

          <div className="text-left sm:text-right">
            <p className="text-2xl font-bold text-gray-900">
              {formatUSD(Number(order.total_amount))}
            </p>
            {profit !== null && (
              <p className="text-sm font-semibold text-[#16a34a]">
                Profit: {formatUSD(profit)}
              </p>
            )}
          </div>
        </div>

        {/* Status & Payment Controls */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-gray-100 pt-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">
              Order status
            </p>
            <div className="grid grid-cols-4 gap-1.5">
              {ORDER_STATUSES.map((s) => (
                <button
                  key={s}
                  type="button"
                  disabled={saving}
                  onClick={() => updateOrderFields({ status: s })}
                  className={`rounded-lg border py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    order.status === s
                      ? "border-[#16a34a] bg-[#16a34a] text-white"
                      : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">
              Payment status
            </p>
            <div className="grid grid-cols-2 gap-2">
              {(["Paid", "Unpaid"] as PaymentStatus[]).map((ps) => (
                <button
                  key={ps}
                  type="button"
                  disabled={saving}
                  onClick={() => updateOrderFields({ payment_status: ps })}
                  className={`rounded-lg border py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    paymentStatus === ps
                      ? ps === "Paid"
                        ? "border-[#16a34a] bg-green-50 text-[#16a34a]"
                        : "border-amber-400 bg-amber-50 text-amber-900"
                      : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  Mark {ps}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Action Buttons: Generate Invoice + Payment Reminder */}
        <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-gray-100 pt-5">
          <button
            type="button"
            onClick={() => setShowInvoice((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#16a34a] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#15803d] cursor-pointer"
          >
            <FileText className="h-4 w-4" />
            {showInvoice ? "Hide Invoice" : "Generate Invoice"}
          </button>

          {paymentStatus === "Unpaid" && (
            <button
              type="button"
              onClick={handleCopyPaymentReminder}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-900 hover:bg-amber-100 cursor-pointer"
            >
              {copiedReminder ? (
                <>
                  <Check className="h-4 w-4 text-[#16a34a]" />
                  Reminder copied
                </>
              ) : (
                <>
                  <BellRing className="h-4 w-4" />
                  Copy payment reminder
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Buyer Info & Items */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6 no-print">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <h2 className="text-sm font-bold uppercase tracking-wider text-gray-500 mb-3">
            Buyer Information
          </h2>
          <div className="space-y-2 text-sm text-gray-700">
            <p>
              <span className="font-semibold text-gray-900">Name:</span>{" "}
              {order.buyer_name}
            </p>
            <p>
              <span className="font-semibold text-gray-900">Phone / WhatsApp:</span>{" "}
              {order.buyer_phone}
            </p>
            <p>
              <span className="font-semibold text-gray-900">Delivery method:</span>{" "}
              {order.delivery_method}
            </p>
            <p>
              <span className="font-semibold text-gray-900">Address:</span>{" "}
              {order.buyer_address}
            </p>
            {order.notes && (
              <p>
                <span className="font-semibold text-gray-900">Notes:</span>{" "}
                {order.notes}
              </p>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <h2 className="text-sm font-bold uppercase tracking-wider text-gray-500 mb-3">
            Order Items
          </h2>
          <div className="space-y-2.5 text-sm">
            {(order.order_items ?? []).map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2 border-b border-gray-100 pb-2 last:border-0 last:pb-0"
              >
                <div>
                  <p className="font-semibold text-gray-900">{item.product_name}</p>
                  <p className="text-xs text-gray-500">
                    {formatUSD(Number(item.price))} &times; {item.quantity}
                  </p>
                </div>
                <span className="font-semibold text-gray-900">
                  {formatUSD(Number(item.subtotal))}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-4 border-t border-gray-200 pt-3 flex items-center justify-between font-bold text-gray-900">
            <span>Total</span>
            <span className="text-[#16a34a]">
              {formatUSD(Number(order.total_amount))}
            </span>
          </div>
        </div>
      </div>

      {/* Generated Invoice Section (also used for Print / Download PDF) */}
      {showInvoice && (
        <div className="rounded-xl border-2 border-gray-900 bg-white p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-gray-200 pb-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#16a34a]">
                Invoice
              </p>
              <h2 className="text-2xl font-bold text-gray-900 mt-0.5">
                {seller.store_name}
              </h2>
              <p className="text-xs text-gray-500 mt-1">Date: {createdDate}</p>
            </div>

            <div className="text-left sm:text-right">
              <p className="font-mono text-base font-bold text-gray-900">
                {invoiceNo}
              </p>
              <span
                className={`mt-1 inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold ${
                  PAYMENT_BADGE_CLASSES[paymentStatus]
                }`}
              >
                {paymentStatus}
              </span>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                Bill To
              </p>
              <p className="font-bold text-gray-900 mt-1">{order.buyer_name}</p>
              <p className="text-gray-700">{order.buyer_phone}</p>
              <p className="text-gray-700">{order.buyer_address}</p>
            </div>
            <div className="sm:text-right">
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                Delivery
              </p>
              <p className="text-gray-900 font-medium mt-1">
                {order.delivery_method}
              </p>
              {order.notes && (
                <p className="text-gray-600 text-xs mt-1">Note: {order.notes}</p>
              )}
            </div>
          </div>

          <div className="mt-6 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-200 text-xs uppercase text-gray-500">
                <tr>
                  <th className="py-2">Item</th>
                  <th className="py-2 text-right">Qty</th>
                  <th className="py-2 text-right">Price</th>
                  <th className="py-2 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {(order.order_items ?? []).map((item) => (
                  <tr key={item.id}>
                    <td className="py-2.5 font-medium text-gray-900">
                      {item.product_name}
                    </td>
                    <td className="py-2.5 text-right text-gray-700">
                      {item.quantity}
                    </td>
                    <td className="py-2.5 text-right text-gray-700">
                      {formatUSD(Number(item.price))}
                    </td>
                    <td className="py-2.5 text-right font-semibold text-gray-900">
                      {formatUSD(Number(item.subtotal))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-5 border-t border-gray-200 pt-4 flex items-center justify-between text-lg font-bold text-gray-900">
            <span>Total</span>
            <span className="text-[#16a34a]">
              {formatUSD(Number(order.total_amount))}
            </span>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-gray-100 pt-5 no-print">
            <button
              type="button"
              onClick={handleDownloadPDF}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#16a34a] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#15803d] cursor-pointer"
            >
              <Printer className="h-4 w-4" />
              Download PDF
            </button>

            <button
              type="button"
              onClick={handleCopyWhatsAppInvoice}
              className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-800 hover:bg-gray-50 cursor-pointer"
            >
              {copiedInvoice ? (
                <>
                  <Check className="h-4 w-4 text-[#16a34a]" />
                  Copied for WhatsApp
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  Copy invoice text for WhatsApp
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
