"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, PlusCircle } from "lucide-react";
import RoleGuard from "@/components/RoleGuard";
import { apiFetch, apiFetchFallback } from "@/lib/api";

export default function NewListingPage() {
  const router = useRouter();

  const [categories, setCategories] = useState([]);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [condition, setCondition] = useState("used");
  const [price, setPrice] = useState("");
  const [location, setLocation] = useState("Dhaka");
  const [imageUrl, setImageUrl] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiFetch("/categories")
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res) ? res : res?.categories || res?.data || [];
        setCategories(list);
        if (list.length > 0) {
          setCategory(list[0].slug || list[0].name || "");
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const payload = {
        title: title.trim(),
        category,
        condition,
        price: Number(price),
        location: location.trim(),
        description: description.trim(),
        images: imageUrl.trim() ? [imageUrl.trim()] : [],
      };

      await apiFetchFallback(["/seller/listings", "/listings"], {
        method: "POST",
        body: JSON.stringify(payload),
      });

      router.push("/dashboard/seller");
      router.refresh();
    } catch (err) {
      setError(err.message || "Could not create listing.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <RoleGuard allowedRoles={["seller"]} requireApprovedSeller>
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
        <Link
          href="/dashboard/seller"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#52605b] hover:text-[#14211d]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Seller Studio
        </Link>

        <div className="rounded-3xl border border-[#e5e2dc] bg-white p-6 sm:p-8 space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0f766e]">
              Inventory
            </p>
            <h1 className="text-2xl font-bold text-[#14211d]">Create New Listing</h1>
            <p className="text-sm text-[#52605b]">
              Submitted listings enter the admin moderation queue before going live.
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
                Title
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Dell UltraSharp 24 Monitor"
                className="h-11 w-full rounded-xl border border-[#e5e2dc] bg-[#faf8f5] px-3.5 text-sm outline-none focus:border-[#0f766e] focus:bg-white"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#52605b]">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[#e5e2dc] bg-[#faf8f5] px-3 text-sm outline-none focus:border-[#0f766e]"
                >
                  {categories.length === 0 ? (
                    <>
                      <option value="electronics">Electronics</option>
                      <option value="furniture">Furniture</option>
                      <option value="vehicles">Vehicles</option>
                      <option value="books">Books</option>
                      <option value="fashion">Fashion</option>
                    </>
                  ) : (
                    categories.map((cat) => {
                      const val = cat.slug || cat.name;
                      return (
                        <option key={cat._id || val} value={val}>
                          {cat.name}
                        </option>
                      );
                    })
                  )}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#52605b]">
                  Condition
                </label>
                <select
                  value={condition}
                  onChange={(e) => setCondition(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[#e5e2dc] bg-[#faf8f5] px-3 text-sm outline-none focus:border-[#0f766e]"
                >
                  <option value="new">New</option>
                  <option value="like-new">Like New</option>
                  <option value="used">Used</option>
                  <option value="fair">Fair</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#52605b]">
                  Price (৳)
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="12500"
                  className="h-11 w-full rounded-xl border border-[#e5e2dc] bg-[#faf8f5] px-3.5 text-sm outline-none focus:border-[#0f766e] focus:bg-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#52605b]">
                  Location
                </label>
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Dhanmondi, Dhaka"
                  className="h-11 w-full rounded-xl border border-[#e5e2dc] bg-[#faf8f5] px-3.5 text-sm outline-none focus:border-[#0f766e] focus:bg-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#52605b]">
                  Image URL
                </label>
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://..."
                  className="h-11 w-full rounded-xl border border-[#e5e2dc] bg-[#faf8f5] px-3.5 text-sm outline-none focus:border-[#0f766e] focus:bg-white"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#52605b]">
                Description
              </label>
              <textarea
                required
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Include usage duration, defects (if any), and included accessories."
                className="w-full rounded-xl border border-[#e5e2dc] bg-[#faf8f5] p-3.5 text-sm outline-none focus:border-[#0f766e] focus:bg-white"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#0f766e] px-6 text-sm font-semibold text-white transition hover:bg-[#115e59] disabled:opacity-60"
            >
              <PlusCircle className="h-4 w-4" />
              {submitting ? "Submitting..." : "Submit for Approval"}
            </button>
          </form>
        </div>
      </div>
    </RoleGuard>
  );
}