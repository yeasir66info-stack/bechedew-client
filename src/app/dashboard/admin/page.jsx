"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, X, ShieldCheck, RefreshCw } from "lucide-react";
import RoleGuard from "@/components/RoleGuard";
import { apiFetch } from "@/lib/api";

export default function AdminDashboardPage() {
  const [pendingListings, setPendingListings] = useState([]);
  const [sellers, setSellers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actingId, setActingId] = useState(null);
  const [statusMsg, setStatusMsg] = useState({ type: "", text: "" });

  const loadModerationData = useCallback(async () => {
    setLoading(true);
    try {
      const [listingsRes, sellersRes] = await Promise.allSettled([
        apiFetch("/admin/listings/pending"),
        apiFetch("/admin/sellers"),
      ]);

      if (listingsRes.status === "fulfilled") {
        const v = listingsRes.value;
        setPendingListings(Array.isArray(v) ? v : v?.listings || v?.data || []);
      }
      if (sellersRes.status === "fulfilled") {
        const v = sellersRes.value;
        setSellers(Array.isArray(v) ? v : v?.sellers || v?.data || []);
      }
    } catch (err) {
      setStatusMsg({
        type: "error",
        text: err.message || "Failed to load moderation queues.",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadModerationData();
  }, [loadModerationData]);

  async function handleListingDecision(id, decision) {
    setActingId(id);
    setStatusMsg({ type: "", text: "" });
    try {
      await apiFetch(`/admin/listings/${id}/${decision}`, { method: "PATCH" });
      setPendingListings((prev) =>
        prev.filter((item) => (item._id || item.id) !== id)
      );
      setStatusMsg({
        type: "success",
        text: `Listing ${decision === "approve" ? "approved" : "rejected"}.`,
      });
    } catch (err) {
      setStatusMsg({
        type: "error",
        text: err.message || "Moderation action failed.",
      });
    } finally {
      setActingId(null);
    }
  }

  async function handleSellerDecision(id, decision) {
    setActingId(id);
    setStatusMsg({ type: "", text: "" });
    const nextStatus = decision === "approve" ? "approved" : "rejected";
    try {
      await apiFetch(`/admin/sellers/${id}/${decision}`, { method: "PATCH" });
      setSellers((prev) =>
        prev.map((s) =>
          (s._id || s.id) === id ? { ...s, sellerStatus: nextStatus } : s
        )
      );
      setStatusMsg({
        type: "success",
        text: `Seller ${nextStatus}.`,
      });
    } catch (err) {
      setStatusMsg({
        type: "error",
        text: err.message || "Seller update failed.",
      });
    } finally {
      setActingId(null);
    }
  }

  const pendingSellersCount = sellers.filter(
    (s) => (s.sellerStatus || "pending") === "pending"
  ).length;

  return (
    <RoleGuard allowedRoles={["admin"]}>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0f766e]/10 text-[#0f766e]">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0f766e]">
                Moderation Console
              </p>
              <h1 className="text-3xl font-bold text-[#14211d]">
                Admin Dashboard
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={loadModerationData}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-[#e5e2dc] bg-white px-4 py-2 text-sm font-medium text-[#14211d] hover:bg-[#faf8f5] disabled:opacity-60"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#e5e2dc] bg-white p-5">
            <p className="text-xs text-[#52605b]">Pending Listings</p>
            <p className="mt-1 text-2xl font-bold text-[#d97706]">
              {pendingListings.length}
            </p>
          </div>
          <div className="rounded-2xl border border-[#e5e2dc] bg-white p-5">
            <p className="text-xs text-[#52605b]">Total Sellers</p>
            <p className="mt-1 text-2xl font-bold text-[#14211d]">
              {sellers.length}
            </p>
          </div>
          <div className="rounded-2xl border border-[#e5e2dc] bg-white p-5">
            <p className="text-xs text-[#52605b]">Pending Seller Approvals</p>
            <p className="mt-1 text-2xl font-bold text-[#0f766e]">
              {pendingSellersCount}
            </p>
          </div>
        </div>

        {statusMsg.text && (
          <p
            className={`rounded-xl border px-4 py-3 text-sm ${
              statusMsg.type === "error"
                ? "border-red-200 bg-red-50 text-red-700"
                : "border-emerald-200 bg-emerald-50 text-emerald-700"
            }`}
          >
            {statusMsg.text}
          </p>
        )}

        {loading ? (
          <p className="text-sm text-[#52605b]">Loading moderation queues...</p>
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            {/* Pending Listings */}
            <section className="rounded-3xl border border-[#e5e2dc] bg-white p-6 space-y-4">
              <h2 className="text-lg font-bold text-[#14211d]">
                Pending Listings ({pendingListings.length})
              </h2>
              {pendingListings.length === 0 ? (
                <p className="text-sm text-[#52605b]">Queue is clear.</p>
              ) : (
                <div className="space-y-3">
                  {pendingListings.map((item) => {
                    const id = item._id || item.id;
                    const busy = actingId === id;
                    return (
                      <div
                        key={id}
                        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl border border-[#f0ede6] p-4"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-[#14211d]">
                            {item.title}
                          </p>
                          <p className="text-xs text-[#52605b]">
                            ৳{Number(item.price || 0).toLocaleString("en-BD")}
                          </p>
                        </div>
                        <div className="flex gap-2 shrink-0">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleListingDecision(id, "approve")}
                            className="inline-flex items-center gap-1 rounded-full bg-[#0f766e] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#115e59] disabled:opacity-60"
                          >
                            <Check className="h-3.5 w-3.5" /> Approve
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleListingDecision(id, "reject")}
                            className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-60"
                          >
                            <X className="h-3.5 w-3.5" /> Reject
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Seller Applications */}
            <section className="rounded-3xl border border-[#e5e2dc] bg-white p-6 space-y-4">
              <h2 className="text-lg font-bold text-[#14211d]">
                Seller Applications ({sellers.length})
              </h2>
              {sellers.length === 0 ? (
                <p className="text-sm text-[#52605b]">
                  No seller applications found.
                </p>
              ) : (
                <div className="space-y-3">
                  {sellers.map((s) => {
                    const id = s._id || s.id;
                    const busy = actingId === id;
                    const status = (s.sellerStatus || "pending").toLowerCase();
                    return (
                      <div
                        key={id}
                        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl border border-[#f0ede6] p-4"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-[#14211d]">
                            {s.shopName || s.name}
                          </p>
                          <p className="text-xs capitalize text-[#52605b]">
                            Status: {status}
                          </p>
                        </div>
                        <div className="flex gap-2 shrink-0">
                          <button
                            type="button"
                            disabled={busy || status === "approved"}
                            onClick={() => handleSellerDecision(id, "approve")}
                            className="inline-flex items-center gap-1 rounded-full bg-[#0f766e] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#115e59] disabled:opacity-50"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            disabled={busy || status === "rejected"}
                            onClick={() => handleSellerDecision(id, "reject")}
                            className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </RoleGuard>
  );
}