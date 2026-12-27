"use client";

import { useState } from "react";

export default function ContactPage() {
  const [sent, setSent] = useState(false);

  return (
    <div className="mx-auto max-w-2xl px-4 py-14 space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#0f766e]">Support</p>
        <h1 className="text-3xl font-bold text-[#14211d]">Contact Bechedaw.com</h1>
      </div>

      {sent && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          Message recorded. Our team will respond via support@bechedaw.com.
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSent(true);
        }}
        className="space-y-4 rounded-3xl border border-[#e5e2dc] bg-white p-6"
      >
        <input
          type="email"
          required
          placeholder="Your email"
          className="h-11 w-full rounded-xl border border-[#e5e2dc] bg-[#faf8f5] px-3.5 text-sm outline-none focus:border-[#0f766e]"
        />
        <textarea
          required
          rows={4}
          placeholder="How can we help?"
          className="w-full rounded-xl border border-[#e5e2dc] bg-[#faf8f5] p-3.5 text-sm outline-none focus:border-[#0f766e]"
        />
        <button
          type="submit"
          className="h-11 rounded-full bg-[#0f766e] px-6 text-sm font-semibold text-white"
        >
          Send Message
        </button>
      </form>
    </div>
  );
}