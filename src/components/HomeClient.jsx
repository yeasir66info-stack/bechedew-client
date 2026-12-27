"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, Chip } from "@heroui/react";
import {
  ShieldCheck,
  Sparkles,
  CreditCard,
  Star,
  MapPin,
  ArrowRight,
  Layers,
  CheckCircle2,
  Bot,
} from "lucide-react";
import { apiFetch } from "@/lib/api";

const FALLBACK_CATEGORIES = [
  { slug: "electronics", name: "Electronics", count: "Verified gadgets" },
  { slug: "furniture", name: "Furniture", count: "Home & office" },
  { slug: "vehicles", name: "Vehicles", count: "Bikes & cars" },
  { slug: "books", name: "Books", count: "Academic & fiction" },
  { slug: "fashion", name: "Fashion", count: "Apparel & accessories" },
  { slug: "home-appliances", name: "Home Appliances", count: "Daily essentials" },
];

const STEPS = [
  {
    step: "01",
    title: "Create your account",
    desc: "Sign up as a buyer or apply as a seller with admin verification.",
  },
  {
    step: "02",
    title: "List or browse items",
    desc: "Filter approved pre-owned listings by price, condition, and area.",
  },
  {
    step: "03",
    title: "Complete secure payment",
    desc: "Pay via verified gateway checkout with separate order & payment tracking.",
  },
  {
    step: "04",
    title: "Receive & review",
    desc: "Confirm delivery on your order and leave a trusted seller rating.",
  },
];

const BENEFITS = [
  {
    icon: ShieldCheck,
    title: "Verified Sellers",
    desc: "Applications and seller status are reviewed before marketplace privileges unlock.",
  },
  {
    icon: Layers,
    title: "Moderated Listings",
    desc: "Every item passes approval so buyers only see active, legitimate goods.",
  },
  {
    icon: CreditCard,
    title: "Secure Payments",
    desc: "Backend-verified transactions prevent duplicate charges and price tampering.",
  },
  {
    icon: Star,
    title: "Community Reviews",
    desc: "Only buyers with delivered orders can leave one-time ratings.",
  },
  {
    icon: Bot,
    title: "AI Shopping Assistant",
    desc: "Ask Bechedaw Assistant for grounded recommendations within your budget.",
  },
];

const TESTIMONIALS = [
  {
    name: "Nafisa Rahman",
    role: "Buyer • Dhanmondi",
    quote: "Found a clean monitor under budget and tracked delivery straight from my dashboard.",
  },
  {
    name: "Tariq Mahmud",
    role: "Verified Seller • Uttara",
    quote: "Clear approval flow and organized order history compared to random social posts.",
  },
  {
    name: "Sadia Karim",
    role: "Buyer & Seller • Mirpur",
    quote: "Condition badges and search filters save hours when comparing second-hand gear.",
  },
];

function formatBDT(amount) {
  const num = Number(amount || 0);
  return `৳${num.toLocaleString("en-BD")}`;
}

export default function HomeClient() {
  const [featured, setFeatured] = useState([]);
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);
  const [loadingListings, setLoadingListings] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadHomeData() {
      try {
        const [listingsRes, categoriesRes] = await Promise.allSettled([
          apiFetch("/listings?status=approved&isFeatured=true&limit=6"),
          apiFetch("/categories"),
        ]);

        if (!active) return;

        if (listingsRes.status === "fulfilled") {
          const payload = listingsRes.value;
          const items = Array.isArray(payload)
            ? payload
            : payload?.listings || payload?.data || [];
          setFeatured(items);
        }

        if (categoriesRes.status === "fulfilled") {
          const payload = categoriesRes.value;
          const cats = Array.isArray(payload)
            ? payload
            : payload?.categories || payload?.data || [];
          if (cats.length > 0) {
            setCategories(cats.slice(0, 6));
          }
        }
      } finally {
        if (active) setLoadingListings(false);
      }
    }

    loadHomeData();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 rounded-3xl border border-[#e5e2dc] bg-white p-8 sm:p-12 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-6">
            <Chip className="inline-flex items-center gap-1.5 bg-[#0f766e]/10 text-[#0f766e] font-medium">
              <Sparkles className="h-3.5 w-3.5" />
              Moderated Community Marketplace
            </Chip>
            <h1 className="text-3xl font-bold tracking-tight text-[#14211d] sm:text-5xl leading-[1.12]">
              Buy and sell pre-owned goods with{" "}
              <span className="text-[#0f766e]">verified trust</span>.
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-[#52605b]">
              Skip risky chat groups. Browse admin-moderated listings, pay
              through verified checkout, and let Bechedaw Assistant match you
              with real local inventory.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/register?role=seller"
                className="rounded-full bg-[#0f766e] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#115e59]"
              >
                Start Selling
              </Link>
              <Link
                href="/listings"
                className="inline-flex items-center gap-2 rounded-full border border-[#14211d]/25 px-7 py-3 text-sm font-semibold text-[#14211d] transition hover:border-[#0f766e] hover:text-[#0f766e]"
              >
                Explore Listings <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-[#14211d] p-6 text-white space-y-5">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <span className="text-xs uppercase tracking-wider text-[#5eead4]">
                  Live Trust Signals
                </span>
                <CheckCircle2 className="h-5 w-5 text-[#5eead4]" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-xl bg-white/5 p-4">
                  <p className="text-2xl font-bold">3 Roles</p>
                  <p className="text-xs text-[#c6cec9]">Buyer, Seller, Admin</p>
                </div>
                <div className="rounded-xl bg-white/5 p-4">
                  <p className="text-2xl font-bold">100%</p>
                  <p className="text-xs text-[#c6cec9]">Moderation queue</p>
                </div>
                <div className="rounded-xl bg-white/5 p-4">
                  <p className="text-2xl font-bold">Verified</p>
                  <p className="text-xs text-[#c6cec9]">Server-side pay</p>
                </div>
                <div className="rounded-xl bg-white/5 p-4">
                  <p className="text-2xl font-bold">AI Ready</p>
                  <p className="text-xs text-[#c6cec9]">Grounded search</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Listings */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0f766e]">
              Curated Picks
            </p>
            <h2 className="text-2xl font-bold text-[#14211d] sm:text-3xl">
              Featured Listings
            </h2>
          </div>
          <Link
            href="/listings"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#0f766e] hover:underline"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loadingListings ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <Card
                key={idx}
                className="animate-pulse border border-[#e5e2dc] bg-white shadow-none"
              >
                <div className="h-48 w-full bg-[#efece6]" />
                <Card.Content className="space-y-3 p-4">
                  <div className="h-5 w-3/4 rounded-md bg-[#efece6]" />
                  <div className="h-4 w-full rounded-md bg-[#efece6]" />
                  <div className="h-4 w-1/2 rounded-md bg-[#efece6]" />
                </Card.Content>
              </Card>
            ))}
          </div>
        ) : featured.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#d6d1c7] bg-white p-12 text-center space-y-3">
            <p className="text-lg font-semibold text-[#14211d]">
              No featured listings available right now
            </p>
            <p className="text-sm text-[#52605b]">
              Explore all approved community items or check back after the next
              admin moderation batch.
            </p>
            <Link
              href="/listings"
              className="inline-block rounded-full bg-[#0f766e] px-5 py-2.5 text-sm font-semibold text-white"
            >
              Browse All Listings
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((item) => {
              const id = item._id || item.id;
              const image =
                item.images?.[0] ||
                "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80";
              return (
                <Card
                  key={id}
                  className="flex h-full flex-col justify-between border border-[#e5e2dc] bg-white shadow-none transition hover:border-[#0f766e]"
                >
                  <div>
                    <div className="h-48 w-full overflow-hidden bg-[#f2efe9]">
                      <img
                        src={image}
                        alt={item.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <Card.Content className="space-y-2.5 p-4">
                      <div className="flex items-center justify-between gap-2">
                        <Chip className="bg-[#faf8f5] text-xs text-[#0f766e]">
                          {item.categoryName || item.category || "General"}
                        </Chip>
                        <span className="rounded-full border border-[#e5e2dc] px-2.5 py-0.5 text-xs capitalize text-[#52605b]">
                          {item.condition || "used"}
                        </span>
                      </div>
                      <h3 className="line-clamp-1 text-base font-bold text-[#14211d]">
                        {item.title}
                      </h3>
                      <p className="line-clamp-2 text-sm text-[#52605b]">
                        {item.description}
                      </p>
                    </Card.Content>
                  </div>

                  <Card.Footer className="flex items-center justify-between border-t border-[#f0ede6] px-4 py-3">
                    <div>
                      <p className="text-base font-bold text-[#14211d]">
                        {formatBDT(item.price)}
                      </p>
                      <p className="flex items-center gap-1 text-xs text-[#52605b]">
                        <MapPin className="h-3.5 w-3.5" />
                        {item.location || "Bangladesh"}
                      </p>
                    </div>
                    <Link
                      href={`/listings/${id}`}
                      className="rounded-full bg-[#14211d] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#0f766e]"
                    >
                      View Details
                    </Link>
                  </Card.Footer>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      {/* How Bechedaw.com Works */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#d97706]">
            Simple Flow
          </p>
          <h2 className="text-2xl font-bold text-[#14211d] sm:text-3xl">
            How Bechedaw.com Works
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((item) => (
            <div
              key={item.step}
              className="h-full rounded-2xl border border-[#e5e2dc] bg-white p-6 space-y-3"
            >
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#0f766e]/10 text-sm font-bold text-[#0f766e]">
                {item.step}
              </span>
              <h3 className="text-base font-bold text-[#14211d]">{item.title}</h3>
              <p className="text-sm leading-relaxed text-[#52605b]">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Popular Categories */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0f766e]">
              Departments
            </p>
            <h2 className="text-2xl font-bold text-[#14211d] sm:text-3xl">
              Popular Categories
            </h2>
          </div>
          <Link
            href="/categories"
            className="text-sm font-semibold text-[#0f766e] hover:underline"
          >
            All categories
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((cat) => {
            const key = cat._id || cat.slug || cat.name;
            const href = `/listings?category=${encodeURIComponent(
              cat.slug || cat.name
            )}`;
            return (
              <Link
                key={key}
                href={href}
                className="flex h-full flex-col justify-between rounded-2xl border border-[#e5e2dc] bg-white p-5 transition hover:border-[#0f766e]"
              >
                <p className="font-bold text-[#14211d]">{cat.name}</p>
                <p className="mt-2 text-xs text-[#52605b]">
                  {cat.description || cat.count || "Browse items"}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Why Choose Bechedaw.com */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0f766e]">
            Platform Standards
          </p>
          <h2 className="text-2xl font-bold text-[#14211d] sm:text-3xl">
            Why Choose Bechedaw.com?
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {BENEFITS.map((benefit) => {
            const Icon = benefit.icon;
            return (
              <div
                key={benefit.title}
                className="h-full rounded-2xl border border-[#e5e2dc] bg-white p-6 space-y-3"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0f766e]/10 text-[#0f766e]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-[#14211d]">
                  {benefit.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#52605b]">
                  {benefit.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
        <h2 className="text-2xl font-bold text-[#14211d] sm:text-3xl">
          Community Voices
        </h2>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <div
              key={t.name}
              className="flex h-full flex-col justify-between rounded-2xl border border-[#e5e2dc] bg-white p-6 space-y-4"
            >
              <p className="text-sm leading-relaxed text-[#14211d]">
                “{t.quote}”
              </p>
              <div>
                <p className="text-sm font-bold text-[#14211d]">{t.name}</p>
                <p className="text-xs text-[#52605b]">{t.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 rounded-3xl bg-[#0f766e] px-8 py-10 text-white">
          <div className="space-y-1.5">
            <h2 className="text-2xl font-bold sm:text-3xl">
              Ready to declutter and earn safely?
            </h2>
            <p className="text-sm text-white/85">
              Submit your seller profile for approval and publish your first
              listing.
            </p>
          </div>
          <Link
            href="/register?role=seller"
            className="shrink-0 rounded-full bg-white px-7 py-3 text-sm font-semibold text-[#0f766e] transition hover:bg-[#f5f3ef]"
          >
            Start Selling
          </Link>
        </div>
      </section>
    </div>
  );
}