import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { Badge } from "@/components/ui/Badge";
import { ShoppingCart } from "lucide-react";
import { OrderActions } from "../OrderActions";

export const dynamic = "force-dynamic";


export const metadata: Metadata = { title: "Orders" };
const fmt = (c: number) => new Intl.NumberFormat("en-PK", { style: "currency", currency: "PKR", maximumFractionDigits: 0 }).format(c / 100);

export default async function VendorOrdersPage() {
  const session = await getSession();
  if (!session || session.role !== "VENDOR") redirect("/login");

  const vendor = await db.vendor.findUnique({ where: { userId: session.id } });
  if (!vendor) redirect("/register");

  const productIds = (await db.product.findMany({ where: { vendorId: vendor.id }, select: { id: true } })).map(p => p.id);

  const orders = await db.order.findMany({
    where:   { items: { some: { productId: { in: productIds } } } },
    orderBy: { createdAt: "desc" },
    take:    50,
    include: {
      user:  { select: { firstName: true, lastName: true } },
      items: { where: { productId: { in: productIds } }, include: { product: { select: { name: true } } } },
    },
  });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-text">Customer Orders</h1>
        <p className="text-text-muted text-sm mt-1">{orders.length} orders for your products</p>
      </div>

      {orders.length === 0 ? (
        <div className="bg-surface border border-border rounded-2xl p-12 text-center">
          <ShoppingCart className="w-10 h-10 text-text-faint mx-auto mb-3" />
          <p className="font-medium text-text">No orders yet</p>
        </div>
      ) : (
        <div className="bg-surface border border-border rounded-2xl overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-bg">
              <tr>
                {["Order","Buyer","Product","Total","Status","Actions"].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-text-muted uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {orders.map(o => (
                <tr key={o.id} className="hover:bg-bg transition-colors">
                  <td className="px-5 py-4 font-mono text-xs">{o.id.slice(-8).toUpperCase()}</td>
                  <td className="px-5 py-4 hidden sm:table-cell">{o.user.firstName} {o.user.lastName.charAt(0)}.</td>
                  <td className="px-5 py-4 hidden md:table-cell text-text-muted truncate max-w-[180px]">{o.items[0]?.product.name}</td>
                  <td className="px-5 py-4 font-medium">{fmt(o.totalInCents)}</td>
                  <td className="px-5 py-4">
                    <Badge variant={o.status === "COMPLETED" ? "success" : o.status === "CANCELLED" ? "danger" : o.status === "CONFIRMED" || o.status === "READY" ? "default" : "warning"}>{o.status}</Badge>
                  </td>
                  <td className="px-5 py-4">
                    <OrderActions orderId={o.id} status={o.status} align="start" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

