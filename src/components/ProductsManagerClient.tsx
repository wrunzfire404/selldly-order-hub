"use client";

import { useState } from "react";
import { Plus, Pencil, Trash2, Lock, Image as ImageIcon } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { formatUSD } from "@/lib/format";
import type { Product, Seller } from "@/types/database";

interface ProductsManagerClientProps {
  seller: Seller;
  initialProducts: Product[];
}

interface ProductFormState {
  name: string;
  price: string;
  stock: string;
  cost_price: string;
  photo_url: string;
  active: boolean;
}

const EMPTY_FORM: ProductFormState = {
  name: "",
  price: "",
  stock: "10",
  cost_price: "",
  photo_url: "",
  active: true,
};

export default function ProductsManagerClient({
  seller,
  initialProducts,
}: ProductsManagerClientProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function openAddForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError(null);
    setFormOpen(true);
  }

  function openEditForm(product: Product) {
    setEditingId(product.id);
    setForm({
      name: product.name,
      price: String(product.price),
      stock: String(product.stock),
      cost_price: product.cost_price !== null ? String(product.cost_price) : "",
      photo_url: product.photo_url ?? "",
      active: product.active,
    });
    setError(null);
    setFormOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (saving) return;
    setError(null);

    const trimmedName = form.name.trim();
    const priceNum = Number(form.price);
    const stockNum = Number.parseInt(form.stock, 10);
    const costNum =
      form.cost_price.trim() === "" ? null : Number(form.cost_price);
    const photoUrl = form.photo_url.trim() === "" ? null : form.photo_url.trim();

    if (!trimmedName) {
      setError("Product name is required.");
      return;
    }
    if (Number.isNaN(priceNum) || priceNum < 0) {
      setError("Price must be 0 or greater.");
      return;
    }
    if (Number.isNaN(stockNum) || stockNum < 0) {
      setError("Stock must be 0 or greater.");
      return;
    }
    if (costNum !== null && (Number.isNaN(costNum) || costNum < 0)) {
      setError("Cost price (HPP) must be 0 or greater.");
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();

      if (editingId) {
        const { data, error: updateError } = await supabase
          .from("products")
          .update({
            name: trimmedName,
            price: priceNum,
            stock: stockNum,
            cost_price: costNum,
            photo_url: photoUrl,
            active: form.active,
          })
          .eq("id", editingId)
          .eq("seller_id", seller.id)
          .select("id, seller_id, name, price, stock, cost_price, photo_url, active, created_at")
          .single();

        if (updateError) {
          setError(updateError.message);
          return;
        }

        setProducts((curr) =>
          curr.map((p) => (p.id === editingId ? (data as Product) : p))
        );
      } else {
        const { data, error: insertError } = await supabase
          .from("products")
          .insert({
            seller_id: seller.id,
            name: trimmedName,
            price: priceNum,
            stock: stockNum,
            cost_price: costNum,
            photo_url: photoUrl,
            active: form.active,
          })
          .select("id, seller_id, name, price, stock, cost_price, photo_url, active, created_at")
          .single();

        if (insertError) {
          setError(insertError.message);
          return;
        }

        setProducts((curr) => [data as Product, ...curr]);
      }

      setFormOpen(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save product.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(productId: string) {
    if (!window.confirm("Delete this product? Past orders will keep their item history.")) {
      return;
    }
    setError(null);
    setDeletingId(productId);
    try {
      const supabase = createClient();
      const { error: deleteError } = await supabase
        .from("products")
        .delete()
        .eq("id", productId)
        .eq("seller_id", seller.id);

      if (deleteError) {
        setError(deleteError.message);
        return;
      }

      setProducts((curr) => curr.filter((p) => p.id !== productId));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete product.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Products</h1>
          <p className="text-sm text-slate-600">
            Manage items on your order form. Cost price (HPP) is private and only visible to you.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddForm}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#16a34a] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#15803d] transition-colors cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add product
        </button>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Add / Edit Form */}
      {formOpen && (
        <form
          onSubmit={handleSave}
          className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm"
        >
          <h2 className="text-base font-bold text-slate-900 mb-4">
            {editingId ? "Edit product" : "New product"}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Product name
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Matcha Cookie Box (6 pcs)"
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#16a34a] focus:outline-none focus:ring-1 focus:ring-[#16a34a]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Price (USD)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="12.00"
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#16a34a] focus:outline-none focus:ring-1 focus:ring-[#16a34a]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Stock quantity
              </label>
              <input
                type="number"
                step="1"
                min="0"
                required
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                placeholder="20"
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#16a34a] focus:outline-none focus:ring-1 focus:ring-[#16a34a]"
              />
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-sm font-medium text-slate-700 mb-1">
                <span>HPP / Cost price (USD, optional)</span>
                <Lock className="h-3.5 w-3.5 text-slate-400" />
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={form.cost_price}
                onChange={(e) => setForm({ ...form, cost_price: e.target.value })}
                placeholder="6.50"
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#16a34a] focus:outline-none focus:ring-1 focus:ring-[#16a34a]"
              />
              <p className="mt-1 text-xs text-slate-500">
                Private — only shown on your seller dashboard to calculate profit.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Photo URL (optional)
              </label>
              <input
                type="url"
                value={form.photo_url}
                onChange={(e) => setForm({ ...form, photo_url: e.target.value })}
                placeholder="https://example.com/product.jpg"
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#16a34a] focus:outline-none focus:ring-1 focus:ring-[#16a34a]"
              />
              <p className="mt-1 text-xs text-slate-500">
                Shown on your public order form so buyers see your item.
              </p>
            </div>

            <div className="sm:col-span-2 flex items-center pt-1">
              <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) => setForm({ ...form, active: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-[#16a34a] focus:ring-[#16a34a]"
                />
                Visible on public order form
              </label>
            </div>
          </div>

          <div className="mt-5 flex items-center gap-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-[#16a34a] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#15803d] disabled:opacity-60 cursor-pointer"
            >
              {saving ? "Saving..." : editingId ? "Save changes" : "Create product"}
            </button>
            <button
              type="button"
              onClick={() => {
                setFormOpen(false);
                setEditingId(null);
              }}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Product List */}
      {products.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-base font-semibold text-slate-900">No products yet</p>
          <p className="mt-1 text-sm text-slate-600">
            Add your first product so buyers can order from your link.
          </p>
          <button
            type="button"
            onClick={openAddForm}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#16a34a] px-4 py-2 text-sm font-semibold text-white hover:bg-[#15803d] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add product
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {products.map((product) => {
            const unitProfit =
              product.cost_price !== null
                ? Number(product.price) - Number(product.cost_price)
                : null;

            return (
              <div
                key={product.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs"
              >
                <div className="flex items-center gap-3.5">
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

                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900">
                        {product.name}
                      </h3>
                      {product.stock === 0 && (
                        <span className="rounded-md bg-red-50 border border-red-200 px-2 py-0.5 text-xs font-semibold text-red-700">
                          Sold out
                        </span>
                      )}
                      {product.stock > 0 && product.stock <= 5 && (
                        <span className="rounded-md bg-amber-50 border border-amber-200 px-2 py-0.5 text-xs font-semibold text-amber-800">
                          Low stock
                        </span>
                      )}
                      {!product.active && (
                        <span className="rounded-md bg-slate-100 border border-slate-200 px-2 py-0.5 text-xs font-medium text-slate-600">
                          Hidden
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600">
                      <span className="font-semibold text-slate-900">
                        {formatUSD(Number(product.price))}
                      </span>
                      <span>Stock: {product.stock}</span>
                      {product.cost_price !== null && (
                        <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                          <Lock className="h-3 w-3" />
                          Cost: {formatUSD(Number(product.cost_price))}
                          {unitProfit !== null && (
                            <span className="text-[#16a34a] font-medium">
                              (Margin: {formatUSD(unitProfit)})
                            </span>
                          )}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditForm(product)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    disabled={deletingId === product.id}
                    onClick={() => handleDelete(product.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    {deletingId === product.id ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
