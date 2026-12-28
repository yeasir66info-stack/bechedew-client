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

const getAuthToken = () => {
  if (typeof window === "undefined") return null;
  return (
    localStorage.getItem("token") ||
    localStorage.getItem("bechedaw_token") ||
    localStorage.getItem("accessToken") ||
    null
  );
};

export default function SellerOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [filter, setFilter] = useState("all");
  const [updatingId, setUpdatingId] = useState("");

  useEffect(() => {
    const fetchSellerOrders = async () => {
      try {
        const token = getAuthToken();

        if (!token) {
          setError("Please log in as a seller to view incoming orders.");
          setLoading(false);
          return;
        }

        const res = await fetch(`${API_BASE}/orders/seller`, {
          headers: { Authorization: `Bearer ${token}` },
          credentials: "include",
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.message || "Failed to load seller orders.");
        }

        setOrders(Array.isArray(data.orders) ? data.orders : []);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchSellerOrders();
  }, []);

  const handleStatusUpdate = async (orderId, nextStatus) => {
    const token = getAuthToken();
    if (!token) {
      setError("Session expired. Please log in again.");
      return;
    }

    setUpdatingId(orderId);
    setError("");
    setNotice("");

    try {
      const res = await fetch(`${API_BASE}/orders/${orderId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        credentials: "include",
        body: JSON.stringify({ status: nextStatus }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || "Failed to update order status.");
      }

      setOrders((prev) =>
        prev.map((order) => (order._id === orderId ? data.order : order))
      );
      setNotice(`Order marked as ${nextStatus}.`);
    } catch (err) {
      setError(err.message || "Failed to update order status.");
    } finally {
      setUpdatingId("");
    }
  };

  const filteredOrders =
    filter === "all"
      ? orders
      : orders.filter(
          (o) => (o.status || "pending").toLowerCase() === filter
        );

  const totalRevenue = orders
    .filter((o) => (o.status || "").toLowerCase() !== "cancelled")
    .reduce(
      (sum, o) => sum + Number(o.totalAmount ?? o.amount ?? o.price ?? 0),
      0
    );

  if (loading) {
    return (
      <div className="p-6 max-w-6xl mx-auto">
        <p className="text-gray-500">Loading seller orders...</p>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Seller Orders</h1>
          <p className="text-sm text-gray-500">
            Manage incoming customer orders on Bechedaw.com
          </p>
        </div>
        <Link
          href="/dashboard/seller"
          className="text-sm font-medium text-blue-600 hover:underline"
        >
          ← Back to Seller Dashboard
        </Link>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-gray-500 uppercase">
            Total Orders
          </p>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            {orders.length}
          </p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-gray-500 uppercase">
            Pending Orders
          </p>
          <p className="text-2xl font-bold text-amber-600 mt-1">
            {
              orders.filter(
                (o) => (o.status || "pending").toLowerCase() === "pending"
              ).length
            }
          </p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium text-gray-500 uppercase">
            Estimated Revenue
          </p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">
            ৳{totalRevenue.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          "all",
          "pending",
          "confirmed",
          "shipped",
          "delivered",
          "cancelled",
        ].map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setFilter(status)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium capitalize transition ${
              filter === status
                ? "bg-blue-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      {notice && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          {notice}
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      )}

      {!error && filteredOrders.length === 0 && (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center">
          <p className="text-gray-600">
            No {filter === "all" ? "" : filter} orders found.
          </p>
        </div>
      )}

      {filteredOrders.length > 0 && (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const status = (order.status || "pending").toLowerCase();
            const badgeClass =
              STATUS_STYLES[status] || "bg-gray-100 text-gray-700";
            const isUpdating = updatingId === order._id;

            return (
              <div
                key={order._id}
                className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4"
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
                  {order.buyerId && (
                    <p className="text-xs text-gray-600">
                      Buyer:{" "}
                      {order.buyerId?.name || order.buyerId?.email || "Customer"}
                    </p>
                  )}

                  <div className="pt-2 flex flex-wrap gap-2">
                    {status === "pending" && (
                      <>
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() =>
                            handleStatusUpdate(order._id, "confirmed")
                          }
                          className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
                        >
                          {isUpdating ? "Updating..." : "Confirm"}
                        </button>
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() =>
                            handleStatusUpdate(order._id, "cancelled")
                          }
                          className="rounded-lg border border-rose-300 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                        >
                          Cancel
                        </button>
                      </>
                    )}

                    {status === "confirmed" && (
                      <button
                        type="button"
                        disabled={isUpdating}
                        onClick={() =>
                          handleStatusUpdate(order._id, "shipped")
                        }
                        className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                      >
                        {isUpdating ? "Updating..." : "Mark Shipped"}
                      </button>
                    )}

                    {status === "shipped" && (
                      <button
                        type="button"
                        disabled={isUpdating}
                        onClick={() =>
                          handleStatusUpdate(order._id, "delivered")
                        }
                        className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-50"
                      >
                        {isUpdating ? "Updating..." : "Mark Delivered"}
                      </button>
                    )}
                  </div>
                </div>

                <div className="text-left md:text-right">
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