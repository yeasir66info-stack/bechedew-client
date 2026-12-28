"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldCheck, Mail, Lock, ArrowRight } from "lucide-react";
import { apiFetch, getDashboardRoute, setAuthSession } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await apiFetch("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const token =
        data?.token ||
        data?.accessToken ||
        data?.data?.token ||
        data?.data?.accessToken ||
        "";
      const user = data?.user || data?.data?.user || null;

      if (!user || (!user.role && !token)) {
        throw new Error("Invalid login response from server.");
      }

      setAuthSession(token, user);
      router.replace(getDashboardRoute(user));
      router.refresh();
    } catch (err) {
      setError(err.message || "Could not sign in. Check your credentials.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mx-auto flex min-h-[75vh] max-w-md items-center px-4 py-12">
      <div className="w-full rounded-3xl border border-[#e5e2dc] bg-white p-8 space-y-6">
        <div className="space-y-2 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0f766e]/10 text-[#0f766e]">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold text-[#14211d]">Welcome back</h1>
          <p className="text-sm text-[#52605b]">
            Sign in to manage orders, seller listings, or moderation.
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-[#52605b]">
              Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52605b]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="h-11 w-full rounded-xl border border-[#e5e2dc] bg-[#faf8f5] pl-10 pr-3.5 text-sm text-[#14211d] outline-none focus:border-[#0f766e] focus:bg-white"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-[#52605b]">
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52605b]" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="h-11 w-full rounded-xl border border-[#e5e2dc] bg-[#faf8f5] pl-10 pr-3.5 text-sm text-[#14211d] outline-none focus:border-[#0f766e] focus:bg-white"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#0f766e] text-sm font-semibold text-white transition hover:bg-[#115e59] disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Login"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <p className="text-center text-sm text-[#52605b]">
          New to Bechedaw.com?{" "}
          <Link
            href="/register"
            className="font-semibold text-[#0f766e] hover:underline"
          >
            Create an account
          </Link>
        </p>
      </div>
    </section>
  );
}