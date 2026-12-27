"use client";

import { useEffect, useState } from "react";
import { Check, X, ShieldCheck } from "lucide-react";
import RoleGuard from "@/components/RoleGuard";
import { apiFetch } from "@/lib/api";

export default function AdminDashboardPage() {
  const [pendingListings, setPendingListings] = useState([]);
  const [sellers, setSellers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState("");

  async function loadModerationData() {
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
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadModerationData();
  }, []);

  async function handleListingDecision(id, decision) {
    setStatusMsg("");
    try {
      await apiFetch(`/admin/listings/${id}/${decision}`, { method: "PATCH" });
      setPendingListings((prev) => prev.filter((item) => (item._id || item.id) !== id));
      setStatusMsg(`Listing ${decision}ed.`);
    } catch (err) {
      setStatusMsg(err.message || "Moderation action failed.");
    }
  }

  async function handleSellerDecision(id, decision) {
    setStatusMsg("");
    try {
      await apiFetch(`/admin/sellers/${id}/${decision}`, { method: "PATCH" });
      setSellers((prev) =>
        prev.map((s) => ((s._id || s.id) === id ? { ...s, sellerStatus: decision } : s))
      );
      setStatusMsg(`Seller ${decision}ed.`);
    } catch (err) {
      setStatusMsg(err.message || "Seller update failed.");
    }
  }

  return (
    <RoleGuard allowedRoles={["admin"]}>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0f766e]/10 text-[#0f766e]">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0f766e]">
              Moderation Console
            </p>
            <h1 className="text-3xl font-bold text-[#14211d]">Admin Dashboard</h1>
          </div>
        </div>

        {statusMsg && (
          <p className="rounded-xl border border-[#e5e2dc] bg-white px-4 py-3 text-sm text-[#14211d]">
            {statusMsg}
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
                    return (
                      <div
                        key={id}
                        className="flex items-center justify-between gap-3 rounded-2xl border border-[#f0ede6] p-4"
                      >
                        <div>
                          <p className="font-semibold text-[#14211d]">{item.title}</p>
                          <p className="text-xs text-[#52605b]">
                            ৳{Number(item.price || 0).toLocaleString("en-BD")}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleListingDecision(id, "approve")}
                            className="inline-flex items-center gap-1 rounded-full bg-[#0f766e] px-3 py-1.5 text-xs font-semibold text-white"
                          >
                            <Check className="h-3.5 w-3.5" /> Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => handleListingDecision(id, "reject")}
                            className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700"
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
                <p className="text-sm text-[#52605b]">No seller applications found.</p>
              ) : (
                <div className="space-y-3">
                  {sellers.map((s) => {
                    const id = s._id || s.id;
                    return (
                      <div
                        key={id}
                        className="flex items-center justify-between gap-3 rounded-2xl border border-[#f0ede6] p-4"
                      >
                        <div>
                          <p className="font-semibold text-[#14211d]">
                            {s.shopName || s.name}
                          </p>
                          <p className="text-xs capitalize text-[#52605b]">
                            Status: {s.sellerStatus || "pending"}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleSellerDecision(id, "approve")}
                            className="inline-flex items-center gap-1 rounded-full bg-[#0f766e] px-3 py-1.5 text-xs font-semibold text-white"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSellerDecision(id, "reject")}
                            className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700"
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