"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import type { ActionResult } from "./auth";

// ── Approve vendor ────────────────────────────────────────────────────────────
export async function approveVendorAction(vendorId: string): Promise<ActionResult> {
  await requireRole("ADMIN").catch(() => { throw new Error("FORBIDDEN"); });
  await db.vendor.update({ where: { id: vendorId }, data: { status: "APPROVED" } });
  revalidatePath("/admin/vendors");
  return { success: true };
}

// ── Suspend vendor ────────────────────────────────────────────────────────────
export async function suspendVendorAction(vendorId: string): Promise<ActionResult> {
  await requireRole("ADMIN").catch(() => { throw new Error("FORBIDDEN"); });
  await db.vendor.update({ where: { id: vendorId }, data: { status: "SUSPENDED" } });
  revalidatePath("/admin/vendors");
  return { success: true };
}

// ── Update order status ───────────────────────────────────────────────────────
export async function updateOrderStatusAction(
  orderId: string,
  status: "CONFIRMED" | "PROCESSING" | "READY" | "COMPLETED" | "CANCELLED"
): Promise<ActionResult> {
  const session = await requireRole("VENDOR", "ADMIN").catch(() => null);
  if (!session) return { error: "Unauthorized" };

  await db.order.update({ where: { id: orderId }, data: { status } });
  revalidatePath("/vendor/orders");
  revalidatePath("/admin");
  revalidatePath("/account/orders");
  return { success: true };
}
