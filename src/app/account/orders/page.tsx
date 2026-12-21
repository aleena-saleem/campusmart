import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronRight, Package } from "lucide-react";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { Badge } from "@/components/ui/Badge";

export const metadata: Metadata = { title: "My Orders" };
export const dynamic = "force-dynamic";

const statusVariant: Record<string, "default" | "success" | "warning" | "danger"> = {
  PENDING:    "default",
  CONFIRMED:  "warning",
  PROCESSING: "warning",
  READY:      "default",
  COMPLETED:  "success",
  CANCELLED:  "danger",
};

const fmt = (c: number) =>
  new Intl.NumberFormat("en-PK", {
    style: "currency", currency: "PKR", maximumFractionDigits: 0,
  }).format(c / 100);

export default async function OrdersPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const orders = await db.order.findMany({
    where:   { userId: session.id },
    orderBy: { createdAt: "desc" },
    take:    20,
    include: { items: { include: { product: { select: { name: true } } } } },
  });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-text">My Orders</h1>
        <p className="text-text-muted text-sm mt-1">Track and manage your reservations</p>
      </div>

      {orders.length === 0 ? (
        <div className="bg-surface border border-border rounded-2xl p-12 text-center">
          <Package className="w-10 h-10 text-text-faint mx-auto mb-3" />
          <p className="font-medium text-text">No orders yet</p>
          <Link href="/products" className="inline-block mt-4 text-sm text-olive-700 font-medium hover:text-olive-800">
            Browse products →
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {orders.map(order => (
            <Link
              key={order.id}
              href={`/account/orders/${order.id}`}
              className="flex items-center justify-between p-5 bg-surface border border-border rounded-2xl hover:border-olive-300 hover:shadow-sm transition group"
            >
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-text font-mono">
                    {order.id.slice(-8).toUpperCase()}
                  </span>
                  <Badge variant={statusVariant[order.status] ?? "default"}>
                    {order.status}
                  </Badge>
                </div>
                <p className="text-xs text-text-muted">
                  {new Date(order.createdAt).toLocaleDateString()} ·{" "}
                  {order.items.length} item{order.items.length !== 1 ? "s" : ""}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold">{fmt(order.totalInCents)}</span>
                <ChevronRight className="w-4 h-4 text-text-faint group-hover:text-text transition-colors" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
