"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ImagePlus } from "lucide-react";
import { createProductAction, type ActionResult } from "@/lib/actions/products";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

const CATEGORIES = [
  { id: "cat_electronics", name: "Electronics"   },
  { id: "cat_books",       name: "Books"         },
  { id: "cat_clothing",    name: "Clothing"      },
  { id: "cat_furniture",   name: "Furniture"     },
  { id: "cat_stationery",  name: "Stationery"    },
  { id: "cat_food",        name: "Food & Drinks" },
  { id: "cat_sports",      name: "Sports"        },
  { id: "cat_accessories", name: "Accessories"   },
];

export default function NewProductPage() {
  const [state, formAction, pending] = useActionState<ActionResult, FormData>(
    createProductAction, {}
  );

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-text">Add New Product</h1>
        <p className="text-text-muted text-sm mt-1">Fill in the details to list a new product</p>
      </div>

      <form action={formAction} className="flex flex-col gap-6">
        <Card>
          <CardHeader><h2 className="text-base font-semibold">Basic Information</h2></CardHeader>
          <CardBody className="flex flex-col gap-5">
            <Input label="Product name" name="name" placeholder="e.g. Wireless Headphones" required />
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-text">Description</label>
              <textarea
                name="description" rows={4}
                placeholder="Describe your product…"
                className="px-3.5 py-2.5 text-sm bg-bg border border-border rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-gold placeholder:text-text-faint"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Price (PKR)" name="priceInCents" type="number"
                placeholder="1200" min="1" required
                hint="Enter full PKR amount, e.g. 1200"
              />
              <Input label="Stock" name="stock" type="number" placeholder="0" min="0" required />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-text">Category</label>
              <select
                name="categoryId" required
                className="px-3.5 py-2.5 text-sm border border-border rounded-xl bg-bg focus:outline-none focus:ring-2 focus:ring-gold text-text"
              >
                <option value="">Select a category</option>
                {CATEGORIES.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-text">Status</label>
              <select
                name="status" defaultValue="ACTIVE"
                className="px-3.5 py-2.5 text-sm border border-border rounded-xl bg-bg focus:outline-none focus:ring-2 focus:ring-gold text-text"
              >
                <option value="ACTIVE">Active (visible to buyers)</option>
                <option value="DRAFT">Draft (hidden)</option>
              </select>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader><h2 className="text-base font-semibold">Product Images</h2></CardHeader>
          <CardBody>
            <div className="border-2 border-dashed border-border rounded-2xl p-8 text-center mb-4">
              <ImagePlus className="w-10 h-10 text-text-faint mx-auto mb-2" />
              <p className="text-sm font-medium text-text">Add image URLs below</p>
              <p className="text-xs text-text-muted mt-1">Maximum 5 images · Use Unsplash or any public URL</p>
            </div>
            <div className="flex flex-col gap-2">
              {[0, 1, 2, 3, 4].map(i => (
                <Input
                  key={i} name="imageUrls" type="url"
                  placeholder={`Image URL ${i + 1}${i === 0 ? " (required)" : " (optional)"}`}
                />
              ))}
            </div>
          </CardBody>
        </Card>

        {state.error && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-200 px-4 py-3 rounded-xl">
            {state.error}
          </p>
        )}

        <div className="flex justify-end gap-3">
          <Link href="/vendor/products">
            <Button type="button" variant="outline">Cancel</Button>
          </Link>
          <Button type="submit" loading={pending}>Publish Product</Button>
        </div>
      </form>
    </div>
  );
}
