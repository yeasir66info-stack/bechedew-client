"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Chip } from "@heroui/react";
import { ArrowLeft, MapPin, ShieldCheck, ShoppingBag } from "lucide-react";
import { apiFetch, getStoredUser } from "@/lib/api";

function formatBDT(amount) {
  return `৳${Number(amount || 0).toLocaleString("en-BD")}`;
}

function ListingDetailContent() {
  const { id } = useParams();
  const router = useRouter();

  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutMsg, setCheckoutMsg] = useState("");

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    apiFetch(`/listings/${id}`)
      .then((res) => {
        if (!active) return;
        setListing(res?.listing || res?.data || res);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Listing not found.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  async function handleBuyNow() {
    const user = getStoredUser();
    if (!user) {
      router.push(`/login?next=/listings/${id}`);
      return;
    }

    setCheckoutLoading(true);
    setCheckoutMsg("");
    try {
      const data = await apiFetch("/orders/checkout", {
        method: "POST",
        body: JSON.stringify({ listingId: id, quantity: 1 }),
      });

      if (data?.checkoutUrl || data?.url) {
        window.location.href = data.checkoutUrl || data.url;
        return;
      }
      setCheckoutMsg("Order created. Check My Orders in your dashboard.");
    } catch (err) {
      setCheckoutMsg(err.message || "Could not start checkout.");
    } finally {
      setCheckoutLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 text-sm text-[#52605b]">
        Loading listing details...
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center space-y-4">
        <p className="text-lg font-bold text-[#14211d]">{error || "Not found"}</p>
        <Link href="/listings" className="text-sm font-semibold text-[#0f766e] hover:underline">
          Back to listings
        </Link>
      </div>
    );
  }

  const image =
    listing.images?.[0] ||
    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=80";

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <Link
        href="/listings"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#52605b] hover:text-[#14211d]"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Listings
      </Link>

      <div className="grid grid-cols-1 gap-8 rounded-3xl border border-[#e5e2dc] bg-white p-6 sm:p-8 lg:grid-cols-12">
        <div className="lg:col-span-7 overflow-hidden rounded-2xl bg-[#f2efe9]">
          <img
            src={image}
            alt={listing.title}
            className="h-80 w-full object-cover sm:h-[420px]"
          />
        </div>

        <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Chip className="bg-[#faf8f5] text-xs text-[#0f766e]">
                {listing.categoryName || listing.category || "General"}
              </Chip>
              <span className="rounded-full border border-[#e5e2dc] px-3 py-0.5 text-xs capitalize text-[#52605b]">
                {listing.condition || "used"}
              </span>
            </div>

            <h1 className="text-2xl font-bold text-[#14211d] sm:text-3xl">
              {listing.title}
            </h1>

            <p className="text-3xl font-bold text-[#0f766e]">
              {formatBDT(listing.price)}
            </p>

            <p className="flex items-center gap-1.5 text-sm text-[#52605b]">
              <MapPin className="h-4 w-4 text-[#0f766e]" />
              {listing.location || "Bangladesh"}
            </p>

            <p className="text-sm leading-relaxed text-[#52605b]">
              {listing.description}
            </p>

            <div className="rounded-2xl border border-[#e5e2dc] bg-[#faf8f5] p-4 space-y-1">
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#0f766e]">
                <ShieldCheck className="h-4 w-4" /> Seller Info
              </p>
              <p className="text-sm font-semibold text-[#14211d]">
                {listing.seller?.shopName ||
                  listing.seller?.name ||
                  listing.sellerName ||
                  "Verified Seller"}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {checkoutMsg && (
              <p className="rounded-xl border border-[#e5e2dc] bg-[#faf8f5] px-4 py-2.5 text-sm text-[#14211d]">
                {checkoutMsg}
              </p>
            )}
            <button
              type="button"
              onClick={handleBuyNow}
              disabled={checkoutLoading}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#0f766e] text-sm font-semibold text-white transition hover:bg-[#115e59] disabled:opacity-60"
            >
              <ShoppingBag className="h-4 w-4" />
              {checkoutLoading ? "Starting checkout..." : "Buy Now"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ListingDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-12 text-sm text-[#52605b]">
          Loading listing details...
        </div>
      }
    >
      <ListingDetailContent />
    </Suspense>
  );
}