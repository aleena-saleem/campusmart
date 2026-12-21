"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { ProductSchema } from "@/lib/validations";
import type { ActionResult } from "./auth";

// Re-export so pages can import the type
export type { ActionResult };

function slugify(name: string, id: string) {
  return `${name}-${id.slice(-6)}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// ── Create product ────────────────────────────────────────────────────────────
export async function createProductAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const session = await requireRole("VENDOR").catch(() => null);
  if (!session) return { error: "You must be a vendor to create products." };

  const vendor = await db.vendor.findUnique({ where: { userId: session.id } });
  if (!vendor || vendor.status !== "APPROVED") {
    return { error: "Your vendor account must be approved before listing products." };
  }

  const raw = {
    name:         formData.get("name"),
    description:  formData.get("description"),
    priceInCents: formData.get("priceInCents"),
    stock:        formData.get("stock"),
    categoryId:   formData.get("categoryId"),
    status:       formData.get("status") || "ACTIVE",
  };

  const parsed = ProductSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  // Vendor enters price in PKR — convert to paisa (×100) for storage
  const priceInCents = Math.round(parsed.data.priceInCents * 100);

  const product = await db.product.create({
    data: {
      vendorId: vendor.id,
      slug:     slugify(parsed.data.name, crypto.randomUUID()),
      ...parsed.data,
      priceInCents,
    },
  });

  const imageUrls = (formData.getAll("imageUrls") as string[]).filter(Boolean);
  if (imageUrls.length > 0) {
    await db.productImage.createMany({
      data: imageUrls.slice(0, 5).map((url, i) => ({
        productId: product.id,
        url,
        position: i,
      })),
    });
  }

  revalidatePath("/products");
  revalidatePath("/vendor/products");
  redirect("/vendor/products");
}

// ── Update product (called via .bind in the edit page) ───────────────────────
export async function updateProductAction(
  productId: string,
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const session = await requireRole("VENDOR").catch(() => null);
  if (!session) return { error: "Unauthorized" };

  const product = await db.product.findUnique({
    where: { id: productId },
    include: { vendor: true },
  });

  if (!product || product.vendor.userId !== session.id) {
    return { error: "Product not found or access denied." };
  }

  const raw = {
    name:         formData.get("name"),
    description:  formData.get("description"),
    priceInCents: formData.get("priceInCents"),
    stock:        formData.get("stock"),
    categoryId:   formData.get("categoryId") ?? product.categoryId,
    status:       formData.get("status") || "ACTIVE",
  };

  const parsed = ProductSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  // Convert PKR → paisa
  const priceInCents = Math.round(parsed.data.priceInCents * 100);

  await db.product.update({
    where: { id: productId },
    data:  { ...parsed.data, priceInCents },
  });

  revalidatePath(`/products/${productId}`);
  revalidatePath("/vendor/products");
  return { success: true };
}

// ── Delete product ────────────────────────────────────────────────────────────
export async function deleteProductAction(productId: string): Promise<ActionResult> {
  const session = await requireRole("VENDOR", "ADMIN").catch(() => null);
  if (!session) return { error: "Unauthorized" };

  const product = await db.product.findUnique({
    where: { id: productId },
    include: { vendor: true },
  });
  if (!product) return { error: "Product not found." };
  if (session.role === "VENDOR" && product.vendor.userId !== session.id) {
    return { error: "Access denied." };
  }

  await db.product.delete({ where: { id: productId } });
  revalidatePath("/vendor/products");
  revalidatePath("/products");
  return { success: true };
}

// ── Atomic reservation ────────────────────────────────────────────────────────
export async function reserveProductAction(
  productId: string,
  quantity: number
): Promise<ActionResult> {
  const session = await requireRole("BUYER", "VENDOR", "ADMIN").catch(() => null);
  if (!session) return { error: "You must be signed in to reserve items." };

  try {
    await db.$transaction(async (tx) => {
      const product = await tx.product.findUnique({
        where:  { id: productId },
        select: { id: true, stock: true, priceInCents: true, status: true },
      });

      if (!product || product.status !== "ACTIVE") throw new Error("Product is not available.");
      if (product.stock < quantity)                 throw new Error(`Only ${product.stock} item(s) in stock.`);

      await tx.product.update({
        where: { id: productId },
        data:  { stock: { decrement: quantity } },
      });

      await tx.order.create({
        data: {
          userId:       session.id,
          totalInCents: product.priceInCents * quantity,
          status:       "PENDING",
          items: {
            create: { productId, quantity, priceInCents: product.priceInCents },
          },
        },
      });
    });

    revalidatePath(`/products/${productId}`);
    revalidatePath("/account/orders");
    return { success: true };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Reservation failed." };
  }
}

// ── Toggle wishlist ───────────────────────────────────────────────────────────
export async function toggleWishlistAction(productId: string): Promise<ActionResult> {
  const session = await requireRole("BUYER", "VENDOR", "ADMIN").catch(() => null);
  if (!session) return { error: "Sign in to save items." };

  const existing = await db.wishlistItem.findUnique({
    where: { userId_productId: { userId: session.id, productId } },
  });
  if (existing) {
    await db.wishlistItem.delete({ where: { id: existing.id } });
  } else {
    await db.wishlistItem.create({ data: { userId: session.id, productId } });
  }

  revalidatePath("/account/wishlist");
  return { success: true };
}

// ── Submit review ─────────────────────────────────────────────────────────────
export async function submitReviewAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const session = await requireRole("BUYER", "VENDOR", "ADMIN").catch(() => null);
  if (!session) return { error: "Sign in to leave a review." };

  const productId = formData.get("productId") as string;
  const rating    = Number(formData.get("rating"));
  const body      = formData.get("body") as string | null;

  if (!productId || rating < 1 || rating > 5) return { error: "Invalid review data." };

  await db.review.upsert({
    where:  { userId_productId: { userId: session.id, productId } },
    update: { rating, body: body ?? undefined },
    create: { userId: session.id, productId, rating, body: body ?? undefined },
  });

  const { _avg, _count } = await db.review.aggregate({
    where:  { productId },
    _avg:   { rating: true },
    _count: { rating: true },
  });

  await db.product.update({
    where: { id: productId },
    data:  { rating: _avg.rating ?? 0, reviewCount: _count.rating },
  });

  revalidatePath(`/products/${productId}`);
  return { success: true };
}
