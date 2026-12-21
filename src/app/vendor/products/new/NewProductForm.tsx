"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ImagePlus, AlertCircle, CheckCircle } from "lucide-react";
import { createProductAction, type ActionResult } from "@/lib/actions/products";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

interface Category { id: string; name: string; icon?: string | null; slug: string }
interface Props { categories: Category[] }

export function NewProductForm({ categories }: Props) {
  const [state, formAction, pending] = useActionState<ActionResult, FormData>(
    createProductAction, {}
  );

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-text">Add New Product</h1>
        <p className="text-text-muted text-sm mt-1">Fill in the details below to list a product</p>
      </div>

      <form action={formAction} className="flex flex-col gap-6">
        {/* ── Basic Info ─────────────────────────────────────────────── */}
        <Card>
          <CardHeader>
            <h2 className="text-base font-semibold">Basic Information</h2>
          </CardHeader>
          <CardBody className="flex flex-col gap-5">

            {/* Name */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="name" className="text-sm font-medium text-text">
                Product name <span className="text-red-500">*</span>
              </label>
              <input
                id="name" name="name" required
                placeholder="e.g. Wireless Noise-Cancelling Headphones"
                className="px-3.5 py-2.5 text-sm bg-bg border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-gold placeholder:text-text-faint text-text"
              />
            </div>

            {/* Description */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="description" className="text-sm font-medium text-text">Description</label>
              <textarea
                id="description" name="description" rows={4}
                placeholder="Describe your product — features, condition, what's included…"
                className="px-3.5 py-2.5 text-sm bg-bg border border-border rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-gold placeholder:text-text-faint text-text"
              />
            </div>

            {/* Price + Stock */}
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="priceInCents" className="text-sm font-medium text-text">
                  Price (PKR) <span className="text-red-500">*</span>
                </label>
                <input
                  id="priceInCents" name="priceInCents" type="number"
                  required min="1" placeholder="e.g. 1500"
                  className="px-3.5 py-2.5 text-sm bg-bg border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-gold placeholder:text-text-faint text-text"
                />
                <p className="text-xs text-text-muted">Enter amount in PKR (e.g. 1500 for PKR 1,500)</p>
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="stock" className="text-sm font-medium text-text">
                  Stock quantity <span className="text-red-500">*</span>
                </label>
                <input
                  id="stock" name="stock" type="number"
                  required min="0" placeholder="e.g. 10"
                  className="px-3.5 py-2.5 text-sm bg-bg border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-gold placeholder:text-text-faint text-text"
                />
                <p className="text-xs text-text-muted">How many units do you have?</p>
              </div>
            </div>

            {/* Category */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="categoryId" className="text-sm font-medium text-text">
                Category <span className="text-red-500">*</span>
              </label>
              {categories.length === 0 ? (
                <div className="px-3.5 py-2.5 text-sm bg-amber-50 border border-amber-200 rounded-xl text-amber-700">
                  No categories found. Contact admin to add categories.
                </div>
              ) : (
                <select
                  id="categoryId" name="categoryId" required
                  className="px-3.5 py-2.5 text-sm border border-border rounded-xl bg-bg focus:outline-none focus:ring-2 focus:ring-gold text-text"
                >
                  <option value="">Select a category…</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.icon ? `${c.icon} ` : ""}{c.name}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Status */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="status" className="text-sm font-medium text-text">Status</label>
              <select
                id="status" name="status" defaultValue="ACTIVE"
                className="px-3.5 py-2.5 text-sm border border-border rounded-xl bg-bg focus:outline-none focus:ring-2 focus:ring-gold text-text"
              >
                <option value="ACTIVE">Active — visible to buyers immediately</option>
                <option value="DRAFT">Draft — hidden, save for later</option>
              </select>
            </div>
          </CardBody>
        </Card>

        {/* ── Images ────────────────────────────────────────────────── */}
        <Card>
          <CardHeader>
            <h2 className="text-base font-semibold">Product Images</h2>
          </CardHeader>
          <CardBody className="flex flex-col gap-4">
            <div className="flex items-start gap-3 p-4 bg-olive-50 border border-olive-200 rounded-xl text-sm text-olive-800">
              <ImagePlus className="w-5 h-5 mt-0.5 shrink-0" />
              <div>
                <p className="font-medium">Add image URLs (up to 5)</p>
                <p className="text-xs mt-0.5 text-olive-700">
                  Paste any public image URL. Try{" "}
                  <a href="https://unsplash.com" target="_blank" rel="noopener noreferrer" className="underline">unsplash.com</a>
                  {" "}for free product photos — right-click an image → Copy image address.
                </p>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              {[0, 1, 2, 3, 4].map(i => (
                <div key={i} className="flex flex-col gap-1">
                  <label className="text-xs text-text-muted">
                    Image {i + 1} {i === 0 ? "(main image)" : "(optional)"}
                  </label>
                  <input
                    name="imageUrls" type="url"
                    placeholder={`https://images.unsplash.com/photo-...`}
                    className="px-3.5 py-2.5 text-sm bg-bg border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-gold placeholder:text-text-faint text-text"
                  />
                </div>
              ))}
            </div>
          </CardBody>
        </Card>

        {/* ── Feedback ──────────────────────────────────────────────── */}
        {state.error && (
          <div className="flex items-start gap-2.5 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{state.error}</span>
          </div>
        )}
        {state.success && (
          <div className="flex items-start gap-2.5 bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-xl text-sm">
            <CheckCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>Product published successfully!</span>
          </div>
        )}

        <div className="flex justify-end gap-3">
          <Link href="/vendor/products">
            <Button type="button" variant="outline">Cancel</Button>
          </Link>
          <Button type="submit" loading={pending} disabled={categories.length === 0}>
            Publish Product
          </Button>
        </div>
      </form>
    </div>
  );
}
