"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Layers, Search } from "lucide-react";
import { apiFetch } from "@/lib/api";

const FALLBACK_CATEGORIES = [
  {
    slug: "electronics",
    name: "Electronics",
    description: "Monitors, laptops, phones, audio gear, and verified accessories.",
    count: "Gadgets & Tech",
  },
  {
    slug: "furniture",
    name: "Furniture",
    description: "Office chairs, desks, sofas, wardrobes, and study setups.",
    count: "Home & Office",
  },
  {
    slug: "vehicles",
    name: "Vehicles",
    description: "Commuter motorcycles, bicycles, scooters, and pre-owned cars.",
    count: "Mobility",
  },
  {
    slug: "books",
    name: "Books",
    description: "University textbooks, engineering references, novels, and exam prep.",
    count: "Academic & Reads",
  },
  {
    slug: "fashion",
    name: "Fashion",
    description: "Jackets, footwear, watches, bags, and seasonal apparel.",
    count: "Apparel",
  },
  {
    slug: "home-appliances",
    name: "Home Appliances",
    description: "Microwaves, air purifiers, fans, irons, and kitchen essentials.",
    count: "Daily Essentials",
  },
];

export default function CategoriesPage() {
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);

  useEffect(() => {
    let active = true;

    apiFetch("/categories")
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res) ? res : res?.categories || res?.data || [];
        if (list.length > 0) {
          setCategories(list);
          setUsingFallback(false);
        } else {
          setUsingFallback(true);
        }
      })
      .catch(() => {
        if (!active) return;
        setUsingFallback(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filtered = categories.filter((cat) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      (cat.name || "").toLowerCase().includes(q) ||
      (cat.slug || "").toLowerCase().includes(q) ||
      (cat.description || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0f766e]">
            Departments
          </p>
          <h1 className="text-3xl font-bold text-[#14211d]">Browse Categories</h1>
          <p className="text-sm text-[#52605b]">
            Pick a department to view approved pre-owned listings with filters.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52605b]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter categories..."
            className="h-10 w-full rounded-full border border-[#e5e2dc] bg-white pl-9 pr-4 text-sm text-[#14211d] outline-none focus:border-[#0f766e]"
          />
        </div>
      </div>

      {usingFallback && !loading && (
        <div className="rounded-2xl border border-[#e5e2dc] bg-[#faf8f5] px-4 py-3 text-xs text-[#52605b]">
          Showing default departments while live `/categories` syncs or is unavailable.
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="animate-pulse rounded-2xl border border-[#e5e2dc] bg-white p-6 space-y-3"
            >
              <div className="h-5 w-1/2 rounded bg-[#efece6]" />
              <div className="h-4 w-full rounded bg-[#efece6]" />
              <div className="h-4 w-3/4 rounded bg-[#efece6]" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#d6d1c7] bg-white p-12 text-center space-y-2">
          <p className="text-lg font-semibold text-[#14211d]">No matching categories</p>
          <p className="text-sm text-[#52605b]">
            Try another keyword or explore all listings directly.
          </p>
          <Link
            href="/listings"
            className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#0f766e] px-5 py-2 text-sm font-semibold text-white"
          >
            Browse All Listings <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((cat) => {
            const slugOrName = cat.slug || cat.name;
            const href = `/listings?category=${encodeURIComponent(slugOrName)}`;
            return (
              <Link
                key={cat._id || slugOrName}
                href={href}
                className="group flex h-full flex-col justify-between rounded-2xl border border-[#e5e2dc] bg-white transition hover:border-[#0f766e]"
              >
                <div className="space-y-3 p-6">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0f766e]/10 text-[#0f766e]">
                      <Layers className="h-5 w-5" />
                    </span>
                    <span className="rounded-full bg-[#faf8f5] px-2.5 py-1 text-xs font-medium text-[#52605b]">
                      {typeof cat.count === "number"
                        ? `${cat.count} items`
                        : cat.count || "Department"}
                    </span>
                  </div>

                  <h2 className="text-lg font-bold text-[#14211d] group-hover:text-[#0f766e]">
                    {cat.name}
                  </h2>
                  <p className="text-sm leading-relaxed text-[#52605b]">
                    {cat.description || "Verified pre-owned items in this category."}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-[#f0ede6] px-6 py-3.5 text-xs font-semibold text-[#0f766e]">
                  <span>Explore listings</span>
                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}