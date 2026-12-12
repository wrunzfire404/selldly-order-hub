"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Minus,
  Plus,
  CheckCircle2,
  Copy,
  Check,
  ShoppingBag,
  Image as ImageIcon,
  AlertCircle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { formatUSD } from "@/lib/format";
import type { PublicProduct } from "@/types/database";

interface PublicOrderFormClientProps {
  sellerSlug: string;
  storeName: string;
  initialProducts: PublicProduct[];
  isDemo?: boolean;
  monthlyLimitReached?: boolean;
}

interface PlacedOrderSummary {
  order_id: string;
  invoice_number: string;
  store_name: string;
  total_amount: number;
  buyer_name: string;
  buyer_phone: string;
  buyer_address: string;
  delivery_method: string;
  notes: string;
  items: Array<{
    product_name: string;
    price: number;
    quantity: number;
    subtotal: number;
  }>;
}

const DELIVERY_METHODS = [
  "Standard Delivery",
  "Express Delivery",
  "Local Pickup",
];

function toFriendlyOrderError(rawMessage: string): string {
  const msg = rawMessage.toLowerCase();
  if (msg.includes("monthly_order_limit_reached")) {
    return "This store has reached its monthly order limit (10 orders/month). Please contact the seller directly.";
  }
  if (msg.includes("sold out") || msg.includes("left in stock")) {
    return rawMessage;
  }
  if (msg.includes("not found")) {
    return "This store could not be found.";
  }
  if (msg.includes("fetch") || msg.includes("network") || msg.includes("service_not_configured")) {
    return "Connection issue while placing your order. Please check your internet and try again.";
  }
  return "Could not place your order right now. Please check your details and try again.";
}

export default function PublicOrderFormClient({
  sellerSlug,
  storeName,
  initialProducts,
  isDemo = false,
  monthlyLimitReached = false,
}: PublicOrderFormClientProps) {
  const [products, setProducts] = useState<PublicProduct[]>(initialProducts);
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [buyerName, setBuyerName] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [buyerAddress, setBuyerAddress] = useState("");
  const [deliveryMethod, setDeliveryMethod] = useState(DELIVERY_METHODS[0]);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [placedOrder, setPlacedOrder] = useState<PlacedOrderSummary | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const selectedItems = useMemo(() => {
    return products
      .filter((p) => (quantities[p.id] ?? 0) > 0)
      .map((p) => ({
        product: p,
        quantity: quantities[p.id] ?? 0,
        subtotal: Number(p.price) * (quantities[p.id] ?? 0),
      }));
  }, [products, quantities]);

  const totalAmount = useMemo(() => {
    return selectedItems.reduce((sum, item) => sum + item.subtotal, 0);
  }, [selectedItems]);

  const totalUnits = useMemo(() => {
    return selectedItems.reduce((sum, item) => sum + item.quantity, 0);
  }, [selectedItems]);

  function adjustQuantity(product: PublicProduct, delta: number) {
    if (product.stock <= 0 || monthlyLimitReached) return;
    setQuantities((prev) => {
      const current = prev[product.id] ?? 0;
      const next = Math.max(0, Math.min(product.stock, current + delta));
      return { ...prev, [product.id]: next };
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting || monthlyLimitReached) return;
    setError(null);

    if (selectedItems.length === 0) {
      setError("Please select at least one product to order.");
      return;
    }

    setSubmitting(true);
    try {
      if (isDemo) {
        const d = new Date();
        const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(
          d.getDate()
        ).padStart(2, "0")}`;
        const demoInvoice = `ORD-${ymd}-DEMO`;

        setProducts((curr) =>
          curr.map((p) => {
            const orderedQty = quantities[p.id] ?? 0;
            if (orderedQty > 0) {
              return { ...p, stock: Math.max(0, p.stock - orderedQty) };
            }
            return p;
          })
        );

        setPlacedOrder({
          order_id: "demo-order-local",
          invoice_number: demoInvoice,
          store_name: storeName,
          total_amount: totalAmount,
          buyer_name: buyerName.trim(),
          buyer_phone: buyerPhone.trim(),
          buyer_address: buyerAddress.trim(),
          delivery_method: deliveryMethod,
          notes: notes.trim(),
          items: selectedItems.map((item) => ({
            product_name: item.product.name,
            price: item.product.price,
            quantity: item.quantity,
            subtotal: item.subtotal,
          })),
        });
        setQuantities({});
        return;
      }

      const supabase = createClient();
      const payloadItems = selectedItems.map((item) => ({
        product_id: item.product.id,
        quantity: item.quantity,
      }));

      const { data, error: rpcError } = await supabase.rpc("place_order", {
        p_seller_slug: sellerSlug,
        p_buyer_name: buyerName.trim(),
        p_buyer_phone: buyerPhone.trim(),
        p_buyer_address: buyerAddress.trim(),
        p_delivery_method: deliveryMethod,
        p_notes: notes.trim(),
        p_items: payloadItems,
      });

      if (rpcError) {
        setError(toFriendlyOrderError(rpcError.message));
        return;
      }

      setProducts((curr) =>
        curr.map((p) => {
          const orderedQty = quantities[p.id] ?? 0;
          if (orderedQty > 0) {
            return { ...p, stock: Math.max(0, p.stock - orderedQty) };
          }
          return p;
        })
      );

      setPlacedOrder({
        order_id: data.order_id,
        invoice_number:
          data.invoice_number ?? data.order_id.slice(0, 8).toUpperCase(),
        store_name: data.store_name ?? storeName,
        total_amount: Number(data.total_amount),
        buyer_name: buyerName.trim(),
        buyer_phone: buyerPhone.trim(),
        buyer_address: buyerAddress.trim(),
        delivery_method: deliveryMethod,
        notes: notes.trim(),
        items: data.items ?? [],
      });

      setQuantities({});
    } catch (err) {
      setError(
        toFriendlyOrderError(err instanceof Error ? err.message : "network")
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCopySummary() {
    if (!placedOrder) return;
    const lines = [
      `Order ${placedOrder.invoice_number} — ${placedOrder.store_name}`,
      `Name: ${placedOrder.buyer_name}`,
      `WhatsApp: ${placedOrder.buyer_phone}`,
      `Address: ${placedOrder.buyer_address}`,
      `Delivery: ${placedOrder.delivery_method}`,
      placedOrder.notes ? `Notes: ${placedOrder.notes}` : null,
      ``,
      `Items:`,
      ...placedOrder.items.map(
        (i) =>
          `- ${i.product_name} x${i.quantity} = ${formatUSD(Number(i.subtotal))}`
      ),
      ``,
      `Total: ${formatUSD(placedOrder.total_amount)}`,
    ]
      .filter((l) => l !== null)
      .join("\n");

    await navigator.clipboard.writeText(lines);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2000);
  }

  if (placedOrder) {
    return (
      <div className="mx-auto max-w-lg px-4 py-10">
        {isDemo && (
          <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-center text-xs font-semibold text-amber-900">
            Demo mode — This test order was not saved to any real store.{" "}
            <Link href="/demo" className="underline">
              View Demo Dashboard
            </Link>
          </div>
        )}

        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col items-center text-center">
            <div className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-green-50 text-[#16a34a] mb-4">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">Order received!</h1>
            <p className="mt-1 text-sm text-slate-600">
              Your order for <span className="font-semibold">{placedOrder.store_name}</span> has been placed.
            </p>
            <p className="mt-2 rounded-md bg-slate-100 px-3 py-1 font-mono text-xs font-semibold text-slate-700">
              Order ID: {placedOrder.invoice_number}
            </p>
          </div>

          <div className="mt-6 border-t border-slate-200 pt-4 space-y-2 text-sm">
            {placedOrder.items.map((item, idx) => (
              <div key={idx} className="flex justify-between gap-2">
                <span className="text-slate-700">
                  {item.product_name} &times; {item.quantity}
                </span>
                <span className="font-semibold text-slate-900">
                  {formatUSD(Number(item.subtotal))}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-4 border-t border-slate-200 pt-4 flex items-center justify-between text-base font-bold">
            <span>Total</span>
            <span className="text-[#16a34a]">
              {formatUSD(placedOrder.total_amount)}
            </span>
          </div>

          <div className="mt-5 rounded-xl bg-slate-50 p-4 text-sm text-slate-700 space-y-1">
            <p>
              <span className="font-medium text-slate-900">Name:</span>{" "}
              {placedOrder.buyer_name}
            </p>
            <p>
              <span className="font-medium text-slate-900">WhatsApp:</span>{" "}
              {placedOrder.buyer_phone}
            </p>
            <p>
              <span className="font-medium text-slate-900">Delivery:</span>{" "}
              {placedOrder.delivery_method}
            </p>
            <p>
              <span className="font-medium text-slate-900">Address:</span>{" "}
              {placedOrder.buyer_address}
            </p>
            {placedOrder.notes && (
              <p>
                <span className="font-medium text-slate-900">Notes:</span>{" "}
                {placedOrder.notes}
              </p>
            )}
          </div>

          <div className="mt-6 space-y-3">
            <button
              type="button"
              onClick={handleCopySummary}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#16a34a] py-3.5 text-base font-semibold text-white hover:bg-[#15803d] cursor-pointer"
            >
              {copiedSummary ? (
                <>
                  <Check className="h-5 w-5" />
                  Order summary copied
                </>
              ) : (
                <>
                  <Copy className="h-5 w-5" />
                  Copy Order Summary
                </>
              )}
            </button>

            <Link
              href={
                isDemo
                  ? "/track/ORD-DEMO-001"
                  : `/track/${encodeURIComponent(placedOrder.invoice_number)}`
              }
              className="block w-full rounded-xl border border-[#16a34a] bg-green-50 py-3.5 text-center text-base font-semibold text-[#16a34a] hover:bg-green-100"
            >
              Track Order Status
            </Link>

            <button
              type="button"
              onClick={() => {
                setPlacedOrder(null);
                setNotes("");
              }}
              className="w-full rounded-xl border border-slate-300 bg-white py-3.5 text-base font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
            >
              Place another order
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-6 sm:py-10">
      {isDemo && (
        <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-amber-950">
          <span className="font-semibold">
            Demo Store — Try placing a test order without signing up.
          </span>
          <Link href="/demo" className="font-bold text-[#16a34a] hover:underline shrink-0">
            View Demo Dashboard &rarr;
          </Link>
        </div>
      )}

      {/* Store Header */}
      <div className="mb-6">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#16a34a] mb-1">
          <ShoppingBag className="h-4 w-4" />
          Order Form
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
          {storeName}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Select your items and fill in your delivery details. No account needed.
        </p>
      </div>

      {monthlyLimitReached && (
        <div className="mb-6 rounded-2xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-950 flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Store order limit reached</p>
            <p className="mt-1 text-amber-900">
              This store has reached the Free plan limit of 10 orders this month. If you are the seller,{" "}
              <Link href="/upgrade" className="font-semibold underline">
                upgrade your plan
              </Link>{" "}
              for unlimited orders.
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Product List */}
        <section>
          <h2 className="text-base font-bold text-slate-900 mb-3">
            1. Choose products
          </h2>

          {products.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600">
              This store has no active products right now.
            </div>
          ) : (
            <div className="space-y-3">
              {products.map((product) => {
                const qty = quantities[product.id] ?? 0;
                const soldOut = product.stock <= 0;

                return (
                  <div
                    key={product.id}
                    className={`rounded-2xl border p-4 transition-colors ${
                      soldOut
                        ? "border-slate-200 bg-slate-100/70 opacity-75"
                        : qty > 0
                        ? "border-[#16a34a] bg-green-50/40 shadow-xs"
                        : "border-slate-200 bg-white shadow-xs"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        {product.photo_url ? (
                          <img
                            src={product.photo_url}
                            alt={product.name}
                            className="h-14 w-14 rounded-xl object-cover border border-slate-200 shrink-0"
                          />
                        ) : (
                          <div className="h-14 w-14 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 shrink-0">
                            <ImageIcon className="h-5 w-5" />
                          </div>
                        )}

                        <div className="min-w-0">
                          <h3 className="text-base font-bold text-slate-900 truncate">
                            {product.name}
                          </h3>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-sm">
                            <span className="font-semibold text-slate-900">
                              {formatUSD(Number(product.price))}
                            </span>
                            {soldOut ? (
                              <span className="inline-flex items-center rounded-md bg-red-50 border border-red-200 px-2 py-0.5 text-xs font-semibold text-red-700">
                                Sold out
                              </span>
                            ) : (
                              <span className="text-xs text-slate-500">
                                {product.stock} in stock
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {!soldOut && (
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            aria-label={`Decrease quantity for ${product.name}`}
                            onClick={() => adjustQuantity(product, -1)}
                            disabled={qty === 0 || monthlyLimitReached}
                            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                          >
                            <Minus className="h-5 w-5" />
                          </button>
                          <span className="w-7 text-center text-base font-bold text-slate-900">
                            {qty}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase quantity for ${product.name}`}
                            onClick={() => adjustQuantity(product, 1)}
                            disabled={qty >= product.stock || monthlyLimitReached}
                            className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#16a34a] text-white hover:bg-[#15803d] disabled:opacity-40 cursor-pointer"
                          >
                            <Plus className="h-5 w-5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Buyer Details */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-900">
            2. Your details
          </h2>

          <div>
            <label htmlFor="buyerName" className="block text-sm font-medium text-slate-700 mb-1">
              Full name
            </label>
            <input
              id="buyerName"
              type="text"
              required
              disabled={monthlyLimitReached}
              value={buyerName}
              onChange={(e) => setBuyerName(e.target.value)}
              placeholder="Jane Doe"
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 focus:border-[#16a34a] focus:outline-none focus:ring-1 focus:ring-[#16a34a]"
            />
          </div>

          <div>
            <label htmlFor="buyerPhone" className="block text-sm font-medium text-slate-700 mb-1">
              WhatsApp / phone number
            </label>
            <input
              id="buyerPhone"
              type="tel"
              required
              disabled={monthlyLimitReached}
              value={buyerPhone}
              onChange={(e) => setBuyerPhone(e.target.value)}
              placeholder="+1 555 012 3456"
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 focus:border-[#16a34a] focus:outline-none focus:ring-1 focus:ring-[#16a34a]"
            />
          </div>

          <div>
            <label htmlFor="buyerAddress" className="block text-sm font-medium text-slate-700 mb-1">
              Delivery address
            </label>
            <textarea
              id="buyerAddress"
              rows={3}
              required
              disabled={monthlyLimitReached}
              value={buyerAddress}
              onChange={(e) => setBuyerAddress(e.target.value)}
              placeholder="Street, apartment, city, postal code"
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 focus:border-[#16a34a] focus:outline-none focus:ring-1 focus:ring-[#16a34a]"
            />
          </div>

          <div>
            <span className="block text-sm font-medium text-slate-700 mb-2">
              Delivery method
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {DELIVERY_METHODS.map((method) => {
                const selected = deliveryMethod === method;
                return (
                  <button
                    key={method}
                    type="button"
                    disabled={monthlyLimitReached}
                    onClick={() => setDeliveryMethod(method)}
                    className={`rounded-xl border px-3 py-3 text-sm font-semibold text-center transition-colors cursor-pointer ${
                      selected
                        ? "border-[#16a34a] bg-green-50 text-[#16a34a]"
                        : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {method}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="notes" className="block text-sm font-medium text-slate-700 mb-1">
              Notes (optional)
            </label>
            <input
              id="notes"
              type="text"
              disabled={monthlyLimitReached}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any special request or landmark"
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 focus:border-[#16a34a] focus:outline-none focus:ring-1 focus:ring-[#16a34a]"
            />
          </div>
        </section>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Order Total & Big Submit Button */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3 shadow-xs">
          <div className="flex items-center justify-between text-sm text-slate-600">
            <span>Selected items ({totalUnits})</span>
            <span className="text-lg font-bold text-slate-900">
              {formatUSD(totalAmount)}
            </span>
          </div>

          <button
            type="submit"
            disabled={submitting || selectedItems.length === 0 || monthlyLimitReached}
            className="w-full rounded-xl bg-[#16a34a] py-4 text-base font-bold text-white hover:bg-[#15803d] disabled:opacity-50 transition-colors cursor-pointer"
          >
            {submitting ? "Placing Order..." : "Place Order"}
          </button>
        </div>
      </form>

      <p className="mt-8 text-center text-xs text-slate-400">
        Powered by Selldly Order Hub
      </p>
    </div>
  );
}
