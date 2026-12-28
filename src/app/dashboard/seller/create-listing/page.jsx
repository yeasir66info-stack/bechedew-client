"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, PlusCircle } from "lucide-react";
import RoleGuard from "@/components/RoleGuard";
import { apiFetch } from "@/lib/api";

export default function CreateListingPage() {
  const router = useRouter();

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    title: "",
    description: "",
    price: "",
    category: "",
    condition: "used",
    location: "",
    imagesText: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    apiFetch("/categories")
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res)
          ? res
          : res?.categories || res?.data || [];
        setCategories(list);
      })
      .catch(() => {
        // Fallback to manual text input if categories endpoint fails
      });

    return () => {
      active = false;
    };
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const numericPrice = Number(form.price);
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setError("Please enter a valid price greater than 0.");
      return;
    }

    const images = form.imagesText
      .split(/[\n,]/)
      .map((url) => url.trim())
      .filter(Boolean);

    setSubmitting(true);

    try {
      await apiFetch("/listings", {
        method: "POST",
        body: JSON.stringify({
          title: form.title.trim(),
          description: form.description.trim(),
          price: numericPrice,
          category: form.category.trim(),
          condition: form.condition,
          location: form.location.trim(),
          images,
        }),
      });

      router.push("/dashboard/seller");
      router.refresh();
    } catch (err) {
      setError(err?.message || "Failed to create listing.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <RoleGuard allowedRoles={["seller", "admin"]}>
      <div className="mx-auto max-w-3xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0f766e]">
              Seller Studio
            </p>
            <h1 className="text-3xl font-bold text-[#14211d]">Create Listing</h1>
          </div>
          <Link
            href="/dashboard/seller"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#e5e2dc] bg-white px-4 py-2 text-sm font-medium text-[#14211d] hover:bg-[#faf8f5]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Link>
        </div>

        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-3xl border border-[#e5e2dc] bg-white p-6 sm:p-8"
        >
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#14211d]">
              Title *
            </label>
            <input
              type="text"
              name="title"
              required
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. iPhone 13 Pro 256GB"
              className="h-11 w-full rounded-xl border border-[#e5e2dc] bg-[#faf8f5] px-3.5 text-sm outline-none focus:border-[#0f766e]"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#14211d]">
                Price (৳) *
              </label>
              <input
                type="number"
                name="price"
                min="1"
                step="any"
                required
                value={form.price}
                onChange={handleChange}
                placeholder="45000"
                className="h-11 w-full rounded-xl border border-[#e5e2dc] bg-[#faf8f5] px-3.5 text-sm outline-none focus:border-[#0f766e]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#14211d]">
                Category *
              </label>
              {categories.length > 0 ? (
                <select
                  name="category"
                  required
                  value={form.category}
                  onChange={handleChange}
                  className="h-11 w-full rounded-xl border border-[#e5e2dc] bg-[#faf8f5] px-3 text-sm text-[#14211d] outline-none focus:border-[#0f766e]"
                >
                  <option value="">Select category</option>
                  {categories.map((cat) => {
                    const val = cat.slug || cat.name;
                    return (
                      <option key={cat._id || val} value={val}>
                        {cat.name}
                      </option>
                    );
                  })}
                </select>
              ) : (
                <input
                  type="text"
                  name="category"
                  required
                  value={form.category}
                  onChange={handleChange}
                  placeholder="electronics"
                  className="h-11 w-full rounded-xl border border-[#e5e2dc] bg-[#faf8f5] px-3.5 text-sm outline-none focus:border-[#0f766e]"
                />
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#14211d]">
                Condition
              </label>
              <select
                name="condition"
                value={form.condition}
                onChange={handleChange}
                className="h-11 w-full rounded-xl border border-[#e5e2dc] bg-[#faf8f5] px-3 text-sm text-[#14211d] outline-none focus:border-[#0f766e]"
              >
                <option value="new">New</option>
                <option value="like-new">Like New</option>
                <option value="used">Used</option>
                <option value="fair">Fair</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#14211d]">
              Pickup Location / Area
            </label>
            <input
              type="text"
              name="location"
              value={form.location}
              onChange={handleChange}
              placeholder="e.g. Dhanmondi, Dhaka"
              className="h-11 w-full rounded-xl border border-[#e5e2dc] bg-[#faf8f5] px-3.5 text-sm outline-none focus:border-[#0f766e]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#14211d]">
              Description *
            </label>
            <textarea
              name="description"
              rows={4}
              required
              value={form.description}
              onChange={handleChange}
              placeholder="Battery health, warranty, defects, accessories..."
              className="w-full rounded-xl border border-[#e5e2dc] bg-[#faf8f5] p-3.5 text-sm outline-none focus:border-[#0f766e]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#14211d]">
              Image URLs (comma or new line separated)
            </label>
            <textarea
              name="imagesText"
              rows={2}
              value={form.imagesText}
              onChange={handleChange}
              placeholder="https://example.com/photo1.jpg, https://example.com/photo2.jpg"
              className="w-full rounded-xl border border-[#e5e2dc] bg-[#faf8f5] p-3.5 text-sm outline-none focus:border-[#0f766e]"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-full bg-[#0f766e] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#115e59] disabled:opacity-60"
            >
              <PlusCircle className="h-4 w-4" />
              {submitting ? "Publishing..." : "Submit for Approval"}
            </button>
          </div>
        </form>
      </div>
    </RoleGuard>
  );
}