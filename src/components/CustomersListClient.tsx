"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, ChevronRight, Users } from "lucide-react";
import { formatUSD } from "@/lib/format";

export interface CustomerSummary {
  id: string;
  name: string;
  phone: string;
  address: string;
  totalOrders: number;
  totalSpent: number;
  lastOrderDate: string | null;
}

interface CustomersListClientProps {
  customers: CustomerSummary[];
}

export default function CustomersListClient({
  customers,
}: CustomersListClientProps) {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) || c.phone.toLowerCase().includes(q)
    );
  }, [customers, search]);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
          <p className="text-sm text-gray-600">
            Buyers are saved automatically from every order. Click a customer to view order history.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="h-4 w-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or phone..."
            className="w-full rounded-lg border border-gray-300 pl-9 pr-3 py-2 text-sm text-gray-900 focus:border-[#16a34a] focus:outline-none focus:ring-1 focus:ring-[#16a34a]"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-10 text-center">
          <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-green-50 text-[#16a34a] mb-3">
            <Users className="h-6 w-6" />
          </div>
          <p className="text-base font-semibold text-gray-900">
            {customers.length === 0 ? "No customers yet" : "No matching customers"}
          </p>
          <p className="mt-1 text-sm text-gray-600">
            {customers.length === 0
              ? "Customers will appear here automatically as soon as someone places an order."
              : "Try a different name or phone number."}
          </p>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto rounded-xl border border-gray-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-500">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Total orders</th>
                  <th className="px-4 py-3">Total spent</th>
                  <th className="px-4 py-3">Last order date</th>
                  <th className="px-4 py-3 text-right">History</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filtered.map((customer) => (
                  <tr key={customer.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3.5 font-semibold text-gray-900">
                      <Link
                        href={`/dashboard/customers/${encodeURIComponent(customer.id)}`}
                        className="hover:text-[#16a34a]"
                      >
                        {customer.name}
                      </Link>
                    </td>
                    <td className="px-4 py-3.5 text-gray-700 font-mono text-xs">
                      {customer.phone}
                    </td>
                    <td className="px-4 py-3.5 text-gray-900 font-medium">
                      {customer.totalOrders}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-[#16a34a]">
                      {formatUSD(customer.totalSpent)}
                    </td>
                    <td className="px-4 py-3.5 text-gray-600">
                      {customer.lastOrderDate
                        ? new Date(customer.lastOrderDate).toLocaleDateString("en-US", {
                            dateStyle: "medium",
                          })
                        : "—"}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Link
                        href={`/dashboard/customers/${encodeURIComponent(customer.id)}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                      >
                        View
                        <ChevronRight className="h-3.5 w-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden space-y-3">
            {filtered.map((customer) => (
              <Link
                key={customer.id}
                href={`/dashboard/customers/${encodeURIComponent(customer.id)}`}
                className="block rounded-xl border border-gray-200 bg-white p-4 hover:bg-gray-50"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-gray-900">
                      {customer.name}
                    </h3>
                    <p className="text-xs font-mono text-gray-500">
                      {customer.phone}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-base font-bold text-[#16a34a]">
                      {formatUSD(customer.totalSpent)}
                    </p>
                    <p className="text-xs text-gray-500">
                      {customer.totalOrders}{" "}
                      {customer.totalOrders === 1 ? "order" : "orders"}
                    </p>
                  </div>
                </div>
                <p className="mt-2 text-xs text-gray-500">
                  Last order:{" "}
                  {customer.lastOrderDate
                    ? new Date(customer.lastOrderDate).toLocaleDateString("en-US", {
                        dateStyle: "medium",
                      })
                    : "—"}
                </p>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
