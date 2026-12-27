"use client";

import { useEffect, useState } from "react";
import { Store, CheckCircle2 } from "lucide-react";
import RoleGuard from "@/components/RoleGuard";
import { apiFetchFallback, getStoredUser, setAuthSession, getAuthToken } from "@/lib/api";

export default function BecomeSellerPage() {
  const [user, setUser] = useState(null);
  const [shopName, setShopName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const stored = getStoredUser();
    setUser(stored);
    if (stored?.phone) setPhone(stored.phone);
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    setSubmitting(true);

    try {
      await apiFetchFallback(["/users/become-seller", "/sellers/apply"], {
        method: "POST",
        body: JSON.stringify({
          shopName: shopName.trim(),
          phone: phone.trim(),
          address: address.trim(),
          note: note.trim(),
        }),
      });

      const updatedUser = {
        ...(user || {}),
        role: "seller",
        sellerStatus: "pending",
      };
      setAuthSession(getAuthToken(), updatedUser);
      setUser(updatedUser);
      setMessage("Seller application submitted. Waiting for admin approval.");
    } catch (err) {
      setError(err.message || "Could not submit seller application.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <RoleGuard allowedRoles={["user", "seller"]}>
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <div className="rounded-3xl border border-[#e5e2dc] bg-white p-8 space-y-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0f766e]/10 text-[#0f766e]">
              <Store className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0f766e]">
                Seller Verification
              </p>
              <h1 className="text-2xl font-bold text-[#14211d]">Become a Seller</h1>
            </div>
          </div>

          <div className="rounded-2xl border border-[#e5e2dc] bg-[#faf8f5] px-4 py-3 text-sm text-[#14211d]">
            Current status:{" "}
            <span className="font-bold capitalize text-[#0f766e]">
              {user?.sellerStatus || "not applied"}
            </span>
          </div>

          {message && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {message}
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#52605b]">
                Shop / Store Name
              </label>
              <input
                type="text"
                required
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                placeholder="e.g., Mirpur Gadget Corner"
                className="h-11 w-full rounded-xl border border-[#e5e2dc] bg-[#faf8f5] px-3.5 text-sm outline-none focus:border-[#0f766e] focus:bg-white"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#52605b]">
                  Contact Phone
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="017XXXXXXXX"
                  className="h-11 w-full rounded-xl border border-[#e5e2dc] bg-[#faf8f5] px-3.5 text-sm outline-none focus:border-[#0f766e] focus:bg-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#52605b]">
                  Pickup Area
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Uttara, Dhaka"
                  className="h-11 w-full rounded-xl border border-[#e5e2dc] bg-[#faf8f5] px-3.5 text-sm outline-none focus:border-[#0f766e] focus:bg-white"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#52605b]">
                What do you plan to sell?
              </label>
              <textarea
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Monitors, laptops, office chairs..."
                className="w-full rounded-xl border border-[#e5e2dc] bg-[#faf8f5] p-3.5 text-sm outline-none focus:border-[#0f766e] focus:bg-white"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="h-11 rounded-full bg-[#0f766e] px-6 text-sm font-semibold text-white transition hover:bg-[#115e59] disabled:opacity-60"
            >
              {submitting ? "Submitting..." : "Submit Application"}
            </button>
          </form>
        </div>
      </div>
    </RoleGuard>
  );
}