"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShoppingBag, Store, UserCheck } from "lucide-react";
import RoleGuard from "@/components/RoleGuard";
import { apiFetch, getStoredUser } from "@/lib/api";

function formatBDT(amount) {
  return `৳${Number(amount || 0).toLocaleString("en-BD")}`;
}

export default function UserDashboardPage() {
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setUser(getStoredUser());
    let active = true;

    apiFetch("/orders/my")
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res) ? res : res?.orders || res?.data || [];
        setOrders(list);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Could not load orders.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <RoleGuard allowedRoles={["user", "seller", "admin"]}>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0f766e]">
              Buyer Workspace
            </p>
            <h1 className="text-3xl font-bold text-[#14211d]">
              Welcome, {user?.name || "Member"}
            </h1>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/listings"
              className="rounded-full border border-[#e5e2dc] bg-white px-4 py-2 text-sm font-medium text-[#14211d] hover:border-[#0f766e]"
            >
              Browse Listings
            </Link>
            {user?.role === "user" && (
              <Link
                href="/dashboard/user/become-seller"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0f766e] px-4 py-2 text-sm font-semibold text-white hover:bg-[#115e59]"
              >
                <Store className="h-4 w-4" /> Become a Seller
              </Link>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#e5e2dc] bg-white p-5">
            <p className="text-xs text-[#52605b]">Total Orders</p>
            <p className="mt-1 text-2xl font-bold text-[#14211d]">{orders.length}</p>
          </div>
          <div className="rounded-2xl border border-[#e5e2dc] bg-white p-5">
            <p className="text-xs text-[#52605b]">Account Role</p>
            <p className="mt-1 text-2xl font-bold capitalize text-[#0f766e]">
              {user?.role || "user"}
            </p>
          </div>
          <div className="rounded-2xl border border-[#e5e2dc] bg-white p-5">
            <p className="text-xs text-[#52605b]">Seller Status</p>
            <p className="mt-1 flex items-center gap-1.5 text-lg font-bold capitalize text-[#14211d]">
              <UserCheck className="h-5 w-5 text-[#0f766e]" />
              {user?.sellerStatus || "none"}
            </p>
          </div>
        </div>

        <div className="rounded-3xl border border-[#e5e2dc] bg-white p-6 space-y-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-[#0f766e]" />
            <h2 className="text-lg font-bold text-[#14211d]">My Orders</h2>
          </div>

          {error && (
            <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          )}

          {loading ? (
            <p className="text-sm text-[#52605b]">Loading orders...</p>
          ) : orders.length === 0 ? (
            <p className="text-sm text-[#52605b]">
              No orders yet. Explore listings to place your first order.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#e5e2dc] text-xs uppercase text-[#52605b]">
                    <th className="py-3 pr-4">Item</th>
                    <th className="py-3 pr-4">Amount</th>
                    <th className="py-3 pr-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0ede6]">
                  {orders.map((order) => (
                    <tr key={order._id || order.id}>
                      <td className="py-3 pr-4 font-medium text-[#14211d]">
                        {order.listingTitle || order.listing?.title || "Marketplace Item"}
                      </td>
                      <td className="py-3 pr-4">{formatBDT(order.amount ?? order.totalPrice)}</td>
                      <td className="py-3 pr-4 capitalize">{order.status || "pending"}</td>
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