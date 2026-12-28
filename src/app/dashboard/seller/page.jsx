"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Package, ShoppingBag } from "lucide-react";
import RoleGuard from "@/components/RoleGuard";
import { apiFetch } from "@/lib/api";

function formatBDT(amount) {
  return `৳${Number(amount || 0).toLocaleString("en-BD")}`;
}

export default function SellerDashboardPage() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiFetch("/listings/my")
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res) ? res : res?.listings || res?.data || [];
        setListings(list);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Could not load your listings.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const approvedCount = listings.filter((l) => l.status === "approved").length;
  const pendingCount = listings.filter((l) => l.status === "pending").length;

  return (
    <RoleGuard allowedRoles={["seller"]} requireApprovedSeller>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0f766e]">
              Seller Studio
            </p>
            <h1 className="text-3xl font-bold text-[#14211d]">My Listings</h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/dashboard/seller/orders"
              className="inline-flex items-center gap-2 rounded-full border border-[#e5e2dc] bg-white px-5 py-2.5 text-sm font-semibold text-[#14211d] hover:bg-[#f7f5f0]"
            >
              <ShoppingBag className="h-4 w-4 text-[#0f766e]" /> View Orders
            </Link>

            <Link
              href="/dashboard/seller/create-listing"
              className="inline-flex items-center gap-2 rounded-full bg-[#0f766e] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#115e59]"
            >
              <Plus className="h-4 w-4" /> Create Listing
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#e5e2dc] bg-white p-5">
            <p className="text-xs text-[#52605b]">Total Listings</p>
            <p className="mt-1 text-2xl font-bold text-[#14211d]">{listings.length}</p>
          </div>
          <div className="rounded-2xl border border-[#e5e2dc] bg-white p-5">
            <p className="text-xs text-[#52605b]">Approved</p>
            <p className="mt-1 text-2xl font-bold text-[#0f766e]">{approvedCount}</p>
          </div>
          <div className="rounded-2xl border border-[#e5e2dc] bg-white p-5">
            <p className="text-xs text-[#52605b]">Pending Review</p>
            <p className="mt-1 text-2xl font-bold text-[#d97706]">{pendingCount}</p>
          </div>
        </div>

        <div className="rounded-3xl border border-[#e5e2dc] bg-white p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Package className="h-5 w-5 text-[#0f766e]" />
            <h2 className="text-lg font-bold text-[#14211d]">Inventory</h2>
          </div>

          {error && (
            <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          )}

          {loading ? (
            <p className="text-sm text-[#52605b]">Loading listings...</p>
          ) : listings.length === 0 ? (
            <p className="text-sm text-[#52605b]">
              You haven&apos;t published any listings yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#e5e2dc] text-xs uppercase text-[#52605b]">
                    <th className="py-3 pr-4">Title</th>
                    <th className="py-3 pr-4">Price</th>
                    <th className="py-3 pr-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0ede6]">
                  {listings.map((item) => (
                    <tr key={item._id || item.id}>
                      <td className="py-3 pr-4 font-medium text-[#14211d]">{item.title}</td>
                      <td className="py-3 pr-4">{formatBDT(item.price)}</td>
                      <td className="py-3 pr-4 capitalize">{item.status || "pending"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </RoleGuard>
  );
}