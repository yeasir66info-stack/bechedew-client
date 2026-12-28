"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ShieldCheck, ArrowRight } from "lucide-react";
import {
  apiFetch,
  apiFetchFallback,
  getDashboardRoute,
  setAuthSession,
} from "@/lib/api";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRole = searchParams.get("role") === "seller" ? "seller" : "user";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [accountType, setAccountType] = useState(initialRole);
  const [shopName, setShopName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const wantsSeller = accountType === "seller";
    const trimmedShopName = shopName.trim();

    try {
      const payload = {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
        role: wantsSeller ? "seller" : "user",
        requestSeller: wantsSeller,
        shopName: wantsSeller ? trimmedShopName : undefined,
      };

      const data = await apiFetch("/auth/register", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      const token =
        data?.token ||
        data?.accessToken ||
        data?.data?.token ||
        data?.data?.accessToken ||
        "";

      let user = data?.user || data?.data?.user || null;

      if (user && typeof user === "object") {
        user = {
          ...user,
          role: String(
            user.role || (wantsSeller ? "seller" : "user")
          )
            .toLowerCase()
            .trim(),
          sellerStatus:
            user.sellerStatus || (wantsSeller ? "pending" : "none"),
          shopName: user.shopName || (wantsSeller ? trimmedShopName : undefined),
        };
      }

      if (token && user) {
        setAuthSession(token, user);
      }

      if (wantsSeller && user && user.role !== "seller") {
        try {
          const sellerRes = await apiFetchFallback(
            ["/users/become-seller", "/sellers/apply", "/auth/become-seller"],
            {
              method: "POST",
              body: JSON.stringify({
                shopName: trimmedShopName,
                phone: phone.trim(),
              }),
            }
          );

          const updatedUser =
            sellerRes?.user || sellerRes?.data?.user || sellerRes?.data;

          if (updatedUser && typeof updatedUser === "object") {
            user = {
              ...user,
              ...updatedUser,
              role: String(updatedUser.role || "seller").toLowerCase().trim(),
            };
          } else {
            user = {
              ...user,
              role: "seller",
              sellerStatus: "pending",
              shopName: trimmedShopName,
            };
          }

          if (token) {
            setAuthSession(token, user);
          }
        } catch {
          if (token && user) {
            setAuthSession(token, user);
          }
          router.replace("/dashboard/user/become-seller");
          router.refresh();
          return;
        }
      }

      if (user && (token || user.role)) {
        setAuthSession(token, user);
        router.replace(getDashboardRoute(user));
        router.refresh();
      } else {
        router.replace("/login?registered=1");
        router.refresh();
      }
    } catch (err) {
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mx-auto flex min-h-[80vh] max-w-lg items-center px-4 py-12">
      <div className="w-full rounded-3xl border border-[#e5e2dc] bg-white p-8 space-y-6">
        <div className="space-y-2 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0f766e]/10 text-[#0f766e]">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold text-[#14211d]">Create account</h1>
          <p className="text-sm text-[#52605b]">
            Join as a buyer or submit a seller profile for admin review.
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-[#faf8f5] p-1 border border-[#e5e2dc]">
            <button
              type="button"
              onClick={() => setAccountType("user")}
              className={`rounded-xl py-2 text-sm font-semibold transition ${
                accountType === "user"
                  ? "bg-white text-[#14211d] shadow-sm"
                  : "text-[#52605b]"
              }`}
            >
              Buyer Account
            </button>
            <button
              type="button"
              onClick={() => setAccountType("seller")}
              className={`rounded-xl py-2 text-sm font-semibold transition ${
                accountType === "seller"
                  ? "bg-white text-[#0f766e] shadow-sm"
                  : "text-[#52605b]"
              }`}
            >
              Apply as Seller
            </button>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-[#52605b]">
              Full Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="h-11 w-full rounded-xl border border-[#e5e2dc] bg-[#faf8f5] px-3.5 text-sm text-[#14211d] outline-none focus:border-[#0f766e] focus:bg-white"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#52605b]">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="h-11 w-full rounded-xl border border-[#e5e2dc] bg-[#faf8f5] px-3.5 text-sm text-[#14211d] outline-none focus:border-[#0f766e] focus:bg-white"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#52605b]">
                Phone
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="017XXXXXXXX"
                className="h-11 w-full rounded-xl border border-[#e5e2dc] bg-[#faf8f5] px-3.5 text-sm text-[#14211d] outline-none focus:border-[#0f766e] focus:bg-white"
              />
            </div>
          </div>

          {accountType === "seller" && (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#52605b]">
                Shop / Store Name
              </label>
              <input
                type="text"
                required
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                placeholder="e.g., Dhaka Tech Hub"
                className="h-11 w-full rounded-xl border border-[#e5e2dc] bg-[#faf8f5] px-3.5 text-sm text-[#14211d] outline-none focus:border-[#0f766e] focus:bg-white"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-[#52605b]">
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="h-11 w-full rounded-xl border border-[#e5e2dc] bg-[#faf8f5] px-3.5 text-sm text-[#14211d] outline-none focus:border-[#0f766e] focus:bg-white"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#0f766e] text-sm font-semibold text-white transition hover:bg-[#115e59] disabled:opacity-60"
          >
            {loading ? "Creating account..." : "Register"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <p className="text-center text-sm text-[#52605b]">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-[#0f766e] hover:underline">
            Login
          </Link>
        </p>
      </div>
    </section>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-lg px-4 py-16 text-sm text-[#52605b]">
          Loading...
        </div>
      }
    >
      <RegisterForm />
    </Suspense>
  );
}