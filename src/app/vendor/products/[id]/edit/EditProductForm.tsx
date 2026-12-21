"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { ActionResult } from "@/lib/actions/products";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { AlertCircle, CheckCircle } from "lucide-react";

interface Category { id: string; name: string; icon?: string | null; slug: string }

interface ProductData {
  id:          string;
  name:        string;
  description: string;
  priceInPKR:  number;   // shown in PKR, NOT paisa
  stock:       number;
  categoryId:  string;
  status:      string;
}

interface Props {
  product:    ProductData;
  categories: Category[];
  action:     (prev: ActionResult, formData: FormData) => Promise<ActionResult>;
}

export function EditProductForm({ product, categories, action }: Props) {
  const [state, formAction, pending] = useActionState<ActionResult, FormData>(action, {});

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-text">Edit Product</h1>
        <p className="text-text-muted text-sm mt-1 line-clamp-1">{product.name}</p>
      </div>

      <form action={formAction} className="flex flex-col gap-6">
        <Card>
          <CardHeader><h2 className="text-base font-semibold">Basic Information</h2></CardHeader>
          <CardBody className="flex flex-col gap-5">

            <div className="flex flex-col gap-1.5">
              <label htmlFor="name" className="text-sm font-medium text-text">Product name</label>
              <input id="name" name="name" required defaultValue={product.name}
                className="px-3.5 py-2.5 text-sm bg-bg border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-gold text-text" />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-text">Description</label>
              <textarea name="description" rows={4} defaultValue={product.description}
                className="px-3.5 py-2.5 text-sm bg-bg border border-border rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-gold text-text" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="priceInCents" className="text-sm font-medium text-text">Price (PKR)</label>
                <input id="priceInCents" name="priceInCents" type="number"
                  defaultValue={product.priceInPKR}
                  className="px-3.5 py-2.5 text-sm bg-bg border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-gold text-text" />
                <p className="text-xs text-text-muted">Enter in PKR (e.g. 1500)</p>
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="stock" className="text-sm font-medium text-text">Stock</label>
                <input id="stock" name="stock" type="number" defaultValue={product.stock}
                  className="px-3.5 py-2.5 text-sm bg-bg border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-gold text-text" />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="categoryId" className="text-sm font-medium text-text">Category</label>
              <select id="categoryId" name="categoryId" defaultValue={product.categoryId}
                className="px-3.5 py-2.5 text-sm border border-border rounded-xl bg-bg focus:outline-none focus:ring-2 focus:ring-gold text-text">
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{c.icon ? `${c.icon} ` : ""}{c.name}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="status" className="text-sm font-medium text-text">Status</label>
              <select id="status" name="status" defaultValue={product.status}
                className="px-3.5 py-2.5 text-sm border border-border rounded-xl bg-bg focus:outline-none focus:ring-2 focus:ring-gold text-text">
                <option value="ACTIVE">Active</option>
                <option value="DRAFT">Draft</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </div>
          </CardBody>
        </Card>

        {state.error && (
          <div className="flex items-start gap-2.5 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" /><span>{state.error}</span>
          </div>
        )}
        {state.success && (
          <div className="flex items-start gap-2.5 bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-xl text-sm">
            <CheckCircle className="w-4 h-4 mt-0.5 shrink-0" /><span>Product updated successfully.</span>
          </div>
        )}

        <div className="flex justify-end gap-3">
          <Link href="/vendor/products"><Button type="button" variant="outline">Cancel</Button></Link>
          <Button type="submit" loading={pending}>Save Changes</Button>
        </div>
      </form>
    </div>
  );
}
