import Link from "next/link";
import {
  ShieldCheck,
  CheckCircle2,
  Store,
  Sparkles,
  ArrowRight,
  Lock,
  Users,
} from "lucide-react";

const pillars = [
  {
    icon: ShieldCheck,
    title: "Role-Based Moderation",
    description:
      "Every listing and seller application goes through structured review so fake accounts and low-effort posts are filtered early.",
  },
  {
    icon: Lock,
    title: "Server-Verified Checkout",
    description:
      "Order totals, roles, and session states are validated cleanly without relying on unverified chat threads.",
  },
  {
    icon: Store,
    title: "Transparent Seller Growth",
    description:
      "Buyers can apply to become sellers, manage active listings, and track fulfillment from a dedicated workspace.",
  },
];

const steps = [
  {
    number: "01",
    title: "Discover & Verify",
    text: "Browse pre-owned electronics, furniture, and everyday essentials with clear pricing and status badges.",
  },
  {
    number: "02",
    title: "Order with Confidence",
    text: "Track purchases in My Orders while sellers coordinate fulfillment through their dashboard.",
  },
  {
    number: "03",
    title: "Keep Standards High",
    text: "Admins review pending listings and seller requests to protect trust across the marketplace.",
  },
];

const highlights = [
  { label: "Workspace Roles", value: "3", note: "Buyer, Seller & Admin" },
  { label: "Moderation Flow", value: "2-Stage", note: "Seller & Listing Review" },
  { label: "Trade Focus", value: "Local", note: "Built for Bangladesh" },
];

export default function AboutPage() {
  return (
    <div className="min-h-[calc(100vh-12rem)] bg-[#faf8f5] text-[#14211d]">
      {/* Hero */}
      <section className="mx-auto max-w-7xl px-4 pt-14 pb-12 sm:px-6 lg:px-8 lg:pt-20 lg:pb-16">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8 space-y-5">
            <p className="inline-flex items-center gap-2 rounded-full border border-[#0f766e]/20 bg-[#0f766e]/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#0f766e]">
              <Sparkles className="h-3.5 w-3.5" />
              About Us
            </p>
            <h1 className="text-4xl font-bold tracking-tight text-[#14211d] sm:text-5xl lg:text-6xl">
              Built for Safer Local Trade
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-[#52605b] sm:text-lg">
              Bechedaw.com combines role-based moderation, server-verified
              checkout, and transparent seller approvals so pre-owned buyers and
              sellers do not have to rely on unverified chat threads.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/listings"
                className="inline-flex items-center gap-2 rounded-full bg-[#0f766e] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#115e59]"
              >
                Browse Listings
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/register?role=seller"
                className="inline-flex items-center gap-2 rounded-full border border-[#e5e2dc] bg-white px-6 py-3 text-sm font-semibold text-[#14211d] transition hover:border-[#0f766e]/40"
              >
                Apply as Seller
              </Link>
            </div>
          </div>

          {/* Platform Snapshot */}
          <div className="lg:col-span-4 rounded-3xl border border-[#e5e2dc] bg-white p-6 space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#52605b]">
              <Users className="h-4 w-4 text-[#0f766e]" />
              Platform Snapshot
            </div>
            <div className="divide-y divide-[#f0ede6]">
              {highlights.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between py-3 first:pt-0 last:pb-0"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#14211d]">
                      {item.label}
                    </p>
                    <p className="text-xs text-[#52605b]">{item.note}</p>
                  </div>
                  <span className="text-xl font-bold text-[#0f766e]">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Core Pillars */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="rounded-3xl border border-[#e5e2dc] bg-white p-7 space-y-4"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0f766e]/10 text-[#0f766e]">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="text-xl font-bold text-[#14211d]">
                  {pillar.title}
                </h2>
                <p className="text-sm leading-relaxed text-[#52605b]">
                  {pillar.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="rounded-3xl border border-[#e5e2dc] bg-white p-8 sm:p-10 space-y-8">
          <div className="max-w-xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0f766e]">
              How It Works
            </p>
            <h2 className="text-2xl font-bold text-[#14211d] sm:text-3xl">
              Structure at every step of the transaction
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {steps.map((step) => (
              <div
                key={step.number}
                className="rounded-2xl border border-[#f0ede6] bg-[#faf8f5] p-6 space-y-3"
              >
                <span className="text-xs font-bold tracking-widest text-[#0f766e]">
                  STEP {step.number}
                </span>
                <h3 className="text-lg font-bold text-[#14211d]">
                  {step.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#52605b]">
                  {step.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="mx-auto max-w-7xl px-4 pt-6 pb-20 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-[#0f766e]/20 bg-[#0f766e]/5 p-8 sm:flex-row sm:items-center sm:p-10">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#0f766e]">
              <CheckCircle2 className="h-4 w-4" />
              Ready to get started
            </div>
            <h2 className="text-2xl font-bold text-[#14211d]">
              Have questions or want to partner with us?
            </h2>
            <p className="text-sm text-[#52605b]">
              Reach out to our team for seller onboarding, moderation support, or
              feedback.
            </p>
          </div>
          <Link
            href="/contact"
            className="shrink-0 rounded-full bg-[#14211d] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#263832]"
          >
            Contact Us
          </Link>
        </div>
      </section>
    </div>
  );
}