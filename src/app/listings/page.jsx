"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Card, Chip } from "@heroui/react";
import { Search, MapPin, SlidersHorizontal } from "lucide-react";
import { apiFetch } from "@/lib/api";

function formatBDT(amount) {
  return `৳${Number(amount || 0).toLocaleString("en-BD")}`;
}

function ListingsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [condition, setCondition] = useState(searchParams.get("condition") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");
  const [sort, setSort] = useState(searchParams.get("sort") || "newest");

  const [categories, setCategories] = useState([]);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setSearch(searchParams.get("search") || "");
    setCategory(searchParams.get("category") || "");
    setCondition(searchParams.get("condition") || "");
    setMaxPrice(searchParams.get("maxPrice") || "");
    setSort(searchParams.get("sort") || "newest");
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    apiFetch("/categories")
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res) ? res : res?.categories || res?.data || [];
        setCategories(list);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    const params = new URLSearchParams({ status: "approved" });
    if (search.trim()) params.set("search", search.trim());
    if (category) params.set("category", category);
    if (condition) params.set("condition", condition);
    if (maxPrice) params.set("maxPrice", maxPrice);
    if (sort) params.set("sort", sort);

    apiFetch(`/listings?${params.toString()}`)
      .then((res) => {
        if (!active) return;
        const items = Array.isArray(res) ? res : res?.listings || res?.data || [];
        setListings(items);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Failed to load listings.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, category, condition, maxPrice, sort]);

  function applyFilters(e) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (category) params.set("category", category);
    if (condition) params.set("condition", condition);
    if (maxPrice) params.set("maxPrice", maxPrice);
    if (sort && sort !== "newest") params.set("sort", sort);
    router.push(`/listings${params.toString() ? `?${params.toString()}` : ""}`);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0f766e]">
            Marketplace Catalog
          </p>
          <h1 className="text-3xl font-bold text-[#14211d]">Browse Listings</h1>
        </div>
        <p className="text-sm text-[#52605b]">
          {loading ? "Loading..." : `${listings.length} approved items`}
        </p>
      </div>

      {/* Filters */}
      <form
        onSubmit={applyFilters}
        className="grid grid-cols-1 gap-3 rounded-2xl border border-[#e5e2dc] bg-white p-4 sm:grid-cols-2 lg:grid-cols-6"
      >
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52605b]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title, model, area..."
            className="h-10 w-full rounded-xl border border-[#e5e2dc] bg-[#faf8f5] pl-9 pr-3 text-sm outline-none focus:border-[#0f766e]"
          />
        </div>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="h-10 rounded-xl border border-[#e5e2dc] bg-[#faf8f5] px-3 text-sm text-[#14211d] outline-none focus:border-[#0f766e]"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => {
            const val = cat.slug || cat.name;
            return (
              <option key={cat._id || val} value={val}>
                {cat.name}
              </option>
            );
          })}
        </select>

        <select
          value={condition}
          onChange={(e) => setCondition(e.target.value)}
          className="h-10 rounded-xl border border-[#e5e2dc] bg-[#faf8f5] px-3 text-sm text-[#14211d] outline-none focus:border-[#0f766e]"
        >
          <option value="">Any Condition</option>
          <option value="new">New</option>
          <option value="like-new">Like New</option>
          <option value="used">Used</option>
          <option value="fair">Fair</option>
        </select>

        <input
          type="number"
          min="0"
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
          placeholder="Max price (৳)"
          className="h-10 rounded-xl border border-[#e5e2dc] bg-[#faf8f5] px-3 text-sm outline-none focus:border-[#0f766e]"
        />

        <div className="flex gap-2">
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="h-10 flex-1 rounded-xl border border-[#e5e2dc] bg-[#faf8f5] px-2.5 text-sm text-[#14211d] outline-none focus:border-[#0f766e]"
          >
            <option value="newest">Newest</option>
            <option value="price_asc">Price: Low-High</option>
            <option value="price_desc">Price: High-Low</option>
          </select>
          <button
            type="submit"
            className="inline-flex h-10 items-center justify-center rounded-xl bg-[#0f766e] px-4 text-sm font-semibold text-white hover:bg-[#115e59]"
          >
            <SlidersHorizontal className="h-4 w-4" />
          </button>
        </div>
      </form>

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="animate-pulse border border-[#e5e2dc] bg-white shadow-none">
              <div className="h-48 w-full bg-[#efece6]" />
              <Card.Content className="space-y-3 p-4">
                <div className="h-5 w-2/3 rounded bg-[#efece6]" />
                <div className="h-4 w-full rounded bg-[#efece6]" />
              </Card.Content>
            </Card>
          ))}
        </div>
      ) : listings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#d6d1c7] bg-white p-12 text-center space-y-2">
          <p className="text-lg font-semibold text-[#14211d]">No listings matched</p>
          <p className="text-sm text-[#52605b]">
            Try clearing one of the filters or searching another keyword.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {listings.map((item) => {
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
                    <h2 className="line-clamp-1 text-base font-bold text-[#14211d]">
                      {item.title}
                    </h2>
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
                    Details
                  </Link>
                </Card.Footer>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function ListingsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-[#52605b]">
          Loading marketplace...
        </div>
      }
    >
      <ListingsContent />
    </Suspense>
  );
}