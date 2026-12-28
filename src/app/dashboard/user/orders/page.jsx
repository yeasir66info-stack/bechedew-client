"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const STATUS_STYLES = {
  pending: "bg-amber-100 text-amber-800",
  confirmed: "bg-blue-100 text-blue-800",
  shipped: "bg-indigo-100 text-indigo-800",
  delivered: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-rose-100 text-rose-800",
};

export default function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const token =
          typeof window !== "undefined"
            ? localStorage.getItem("token") ||
              localStorage.getItem("bechedaw_token")
            : null;

        if (!token) {
          setError("Please log in to view your orders.");
          setLoading(false);
          return;
        }

        const res = await fetch(`${API_BASE}/orders/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.message || "Failed to load orders.");
        }

        setOrders(Array.isArray(data.orders) ? data.orders : []);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  if (loading) {
    return (
      <div className="p-6 max-w-5xl mx-auto">
        <p className="text-gray-500">Loading your orders...</p>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Orders</h1>
          <p className="text-sm text-gray-500">
            Track your purchases on Bechedaw.com
          </p>
        </div>
        <Link
          href="/dashboard/user"
          className="text-sm font-medium text-blue-600 hover:underline"
        >
          ← Back to Dashboard
        </Link>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      )}

      {!error && orders.length === 0 && (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center">
          <p className="text-gray-600 mb-4">
            You haven&apos;t placed any orders yet.
          </p>
          <Link
            href="/listings"
            className="inline-block rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Browse Listings
          </Link>
        </div>
      )}

      {orders.length > 0 && (
        <div className="space-y-4">
          {orders.map((order) => {
            const status = (order.status || "pending").toLowerCase();
            const badgeClass =
              STATUS_STYLES[status] || "bg-gray-100 text-gray-700";

            return (
              <div
                key={order._id}
                className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-gray-900">
                      {order.listingId?.title ||
                        order.title ||
                        `Order #${order._id?.slice(-6)}`}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${badgeClass}`}
                    >
                      {status}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500">
                    Order ID: {order._id}
                    {order.createdAt &&
                      ` • ${new Date(order.createdAt).toLocaleDateString()}`}
                  </p>
                </div>

                <div className="text-left sm:text-right">
                  <p className="text-lg font-bold text-gray-900">
                    ৳{order.totalAmount ?? order.amount ?? order.price ?? 0}
                  </p>
                  {order.paymentStatus && (
                    <p className="text-xs text-gray-500 capitalize">
                      Payment: {order.paymentStatus}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}