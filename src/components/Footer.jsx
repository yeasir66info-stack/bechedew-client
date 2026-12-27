"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShieldCheck, Mail, MapPin, Phone, Globe } from "lucide-react";

function XLogo({ className = "h-4 w-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export default function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [year, setYear] = useState(2026);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  const handleNewsletter = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer className="border-t border-[#e5e2dc] bg-[#14211d] text-[#f5f3ef]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4 space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0f766e] text-white">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <span className="text-lg font-bold tracking-tight text-white">
                Bechedaw<span className="text-[#5eead4]">.com</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-[#c6cec9]">
              A verified, community-driven marketplace for pre-owned goods with
              moderated listings, protected payments, and AI-assisted discovery.
            </p>
            <div className="space-y-1.5 text-sm text-[#c6cec9]">
              <p className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#5eead4]" /> Dhaka, Bangladesh
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#5eead4]" /> support@bechedaw.com
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-[#5eead4]" /> +880 1700-000000
              </p>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Marketplace
            </h3>
            <ul className="space-y-2 text-sm text-[#c6cec9]">
              <li><Link href="/" className="hover:text-white">Home</Link></li>
              <li><Link href="/listings" className="hover:text-white">Browse Listings</Link></li>
              <li><Link href="/categories" className="hover:text-white">Categories</Link></li>
              <li><Link href="/dashboard/user/become-seller" className="hover:text-white">Become a Seller</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Company
            </h3>
            <ul className="space-y-2 text-sm text-[#c6cec9]">
              <li><Link href="/about" className="hover:text-white">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-white">Contact</Link></li>
              <li><Link href="/terms" className="hover:text-white">Terms &amp; Safety</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-4 space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Weekly Deals Digest
            </h3>
            <p className="text-sm text-[#c6cec9]">
              Get notified about verified local drops and price alerts.
            </p>
            <form onSubmit={handleNewsletter} className="flex gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (subscribed) setSubscribed(false);
                }}
                placeholder="Enter your email"
                className="h-9 flex-1 rounded-lg bg-white px-3 text-sm text-[#14211d] outline-none"
              />
              <button
                type="submit"
                className="h-9 shrink-0 rounded-lg bg-[#0f766e] px-4 text-sm font-medium text-white hover:bg-[#115e59]"
              >
                Subscribe
              </button>
            </form>
            {subscribed && (
              <p className="text-xs text-[#5eead4]">
                Subscribed to UI preview alerts.
              </p>
            )}
            <div className="flex items-center gap-3 pt-2">
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Bechedaw on X"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-[#c6cec9] hover:border-[#5eead4] hover:text-white"
              >
                <XLogo className="h-4 w-4" />
              </a>
              <Link
                href="/listings"
                aria-label="Bechedaw Web"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-[#c6cec9] hover:border-[#5eead4] hover:text-white"
              >
                <Globe className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#9aa8a1]">
          <p>© {year} Bechedaw.com. All rights reserved.</p>
          <p>Moderated community buy &amp; sell marketplace.</p>
        </div>
      </div>
    </footer>
  );
}