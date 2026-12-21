"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { ActionResult } from "@/lib/actions/products";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

interface ProductData {
  id:           string;
  name:         string;
  description:  string;
  priceInCents: number;
  stock:        number;
  categoryId:   string;
  status:       string;
}

interface Props {
  product: ProductData;
  action:  (prev: ActionResult, formData: FormData) => Promise<ActionResult>;
}

export function EditProductForm({ product, action }: Props) {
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
            <Input label="Product name" name="name" defaultValue={product.name} required />
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-text">Description</label>
              <textarea
                name="description" rows={4}
                defaultValue={product.description}
                className="px-3.5 py-2.5 text-sm bg-bg border border-border rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-gold"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Input label="Price (PKR)" name="priceInCents" type="number" defaultValue={product.priceInCents} />
              <Input label="Stock"       name="stock"        type="number" defaultValue={product.stock}        />
            </div>
            <input type="hidden" name="categoryId" value={product.categoryId} />
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-text">Status</label>
              <select
                name="status" defaultValue={product.status}
                className="px-3.5 py-2.5 text-sm border border-border rounded-xl bg-bg focus:outline-none focus:ring-2 focus:ring-gold text-text"
              >
                <option value="ACTIVE">Active</option>
                <option value="DRAFT">Draft</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </div>
          </CardBody>
        </Card>

        {state.error && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-200 px-4 py-3 rounded-xl">
            {state.error}
          </p>
        )}
        {state.success && (
          <p className="text-sm text-emerald-600 bg-emerald-50 border border-emerald-200 px-4 py-3 rounded-xl">
            ✓ Product updated successfully.
          </p>
        )}

        <div className="flex justify-end gap-3">
          <Link href="/vendor/products">
            <Button type="button" variant="outline">Cancel</Button>
          </Link>
          <Button type="submit" loading={pending}>Save Changes</Button>
        </div>
      </form>
    </div>
  );
}
