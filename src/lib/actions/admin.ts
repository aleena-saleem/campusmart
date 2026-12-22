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

const ALLOWED_TRANSITIONS: Record<string, string[]> = {
  PENDING:    ["CONFIRMED", "CANCELLED"],
  CONFIRMED:  ["PROCESSING", "READY", "COMPLETED", "CANCELLED"],
  PROCESSING: ["READY", "COMPLETED", "CANCELLED"],
  READY:      ["COMPLETED", "CANCELLED"],
  COMPLETED:  [],
  CANCELLED:  [],
};

// ── Update order status ───────────────────────────────────────────────────────
export async function updateOrderStatusAction(
  orderId: string,
  status: "CONFIRMED" | "PROCESSING" | "READY" | "COMPLETED" | "CANCELLED"
): Promise<ActionResult> {
  const session = await requireRole("VENDOR", "ADMIN").catch(() => null);
  if (!session) return { error: "Unauthorized" };

  let vendorId: string | undefined;
  if (session.role === "VENDOR") {
    const vendor = await db.vendor.findUnique({
      where: { userId: session.id },
      select: { id: true, status: true },
    });
    if (!vendor || vendor.status !== "APPROVED") {
      return { error: "Your vendor account must be approved to manage orders." };
    }
    vendorId = vendor.id;
  }

  try {
    await db.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id: orderId },
        include: {
          items: {
            select: {
              productId: true,
              quantity: true,
              product: { select: { vendorId: true } },
            },
          },
        },
      });

      if (!order) throw new Error("Order not found.");

      if (vendorId && !order.items.some((item) => item.product.vendorId === vendorId)) {
        throw new Error("You do not have permission to update this order.");
      }

      const allowed = ALLOWED_TRANSITIONS[order.status] ?? [];
      if (!allowed.includes(status)) {
        throw new Error(`Cannot change order from ${order.status} to ${status}.`);
      }

      await tx.order.update({ where: { id: orderId }, data: { status } });

      if (status === "CANCELLED") {
        for (const item of order.items) {
          await tx.product.update({
            where: { id: item.productId },
            data: { stock: { increment: item.quantity } },
          });
        }
      }
    });

    revalidatePath("/vendor/dashboard");
    revalidatePath("/vendor/orders");
    revalidatePath("/admin");
    revalidatePath("/account/orders");
    revalidatePath(`/account/orders/${orderId}`);
    return { success: true };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Failed to update order." };
  }
}
