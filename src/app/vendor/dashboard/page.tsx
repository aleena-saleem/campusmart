import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Package, ShoppingCart, TrendingUp, AlertCircle, PlusCircle } from "lucide-react";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { Card, CardBody } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { OrderActions } from "../OrderActions";

export const dynamic = "force-dynamic";


export const metadata: Metadata = { title: "Dashboard" };

const fmt = (c: number) => new Intl.NumberFormat("en-PK", { style: "currency", currency: "PKR", maximumFractionDigits: 0 }).format(c / 100);

export default async function VendorDashboardPage() {
  const session = await getSession();
  if (!session || session.role !== "VENDOR") redirect("/login");

  const vendor = await db.vendor.findUnique({
    where: { userId: session.id },
    include: {
      products: { select: { id: true, name: true, stock: true, status: true } },
      _count:   { select: { products: true } },
    },
  });

  if (!vendor) redirect("/register");

  if (vendor.status === "PENDING") {
    return (
      <div className="flex flex-col gap-6">
        <h1 className="text-2xl font-bold text-text">Dashboard</h1>
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 flex items-start gap-4">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-amber-800">Application Pending</p>
            <p className="text-sm text-amber-700 mt-1">Your vendor application is under review. You&apos;ll be notified once approved.</p>
          </div>
        </div>
      </div>
    );
  }

  if (vendor.status === "SUSPENDED") {
    return (
      <div className="flex flex-col gap-6">
        <h1 className="text-2xl font-bold text-text">Dashboard</h1>
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6">
          <p className="font-semibold text-red-800">Account Suspended</p>
          <p className="text-sm text-red-700 mt-1">Your vendor account has been suspended. Contact support.</p>
        </div>
      </div>
    );
  }

  // Fetch order stats
  const vendorProductIds = vendor.products.map(p => p.id);
  const [pendingOrders, revenue] = await Promise.all([
    db.order.count({ where: { status: "PENDING", items: { some: { productId: { in: vendorProductIds } } } } }),
    db.orderItem.aggregate({ where: { productId: { in: vendorProductIds }, order: { status: "COMPLETED" } }, _sum: { priceInCents: true } }),
  ]);

  const recentOrders = await db.order.findMany({
    where:   { items: { some: { productId: { in: vendorProductIds } } } },
    orderBy: { createdAt: "desc" },
    take:    5,
    include: { items: { where: { productId: { in: vendorProductIds } }, include: { product: { select: { name: true } } } } },
  });

  const stats = [
    { label: "Total Products", value: vendor._count.products.toString(), icon: Package,     color: "text-olive-700",   bg: "bg-olive-50"  },
    { label: "Pending Orders", value: pendingOrders.toString(),          icon: ShoppingCart, color: "text-amber-700",   bg: "bg-amber-50"  },
    { label: "Total Revenue",  value: fmt(revenue._sum.priceInCents ?? 0), icon: TrendingUp, color: "text-emerald-700", bg: "bg-emerald-50" },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-text">Dashboard</h1>
          <p className="text-text-muted text-sm mt-1">Welcome back, {session.firstName}</p>
        </div>
        <Link href="/vendor/products/new" className="inline-flex items-center gap-2 bg-olive-700 text-white text-sm font-semibold px-4 py-2 rounded-xl hover:bg-olive-800 transition-colors">
          <PlusCircle className="w-4 h-4" /> Add Product
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {stats.map(({ label, value, icon: Icon, color, bg }) => (
          <Card key={label}>
            <CardBody className="flex items-center gap-4">
              <div className={`p-3 rounded-xl shrink-0 ${bg}`}><Icon className={`w-5 h-5 ${color}`} /></div>
              <div><p className="text-xs text-text-muted">{label}</p><p className="text-xl font-bold text-text">{value}</p></div>
            </CardBody>
          </Card>
        ))}
      </div>

      <Card>
        <CardBody>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-text">Recent Orders</h2>
            <Link href="/vendor/orders" className="text-xs font-medium text-olive-700 hover:text-olive-800">
              View all orders →
            </Link>
          </div>
          {recentOrders.length === 0 ? (
            <p className="text-sm text-text-muted text-center py-6">No orders yet.</p>
          ) : (
            <div className="flex flex-col gap-2">
              {recentOrders.map(o => (
                <div key={o.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-bg rounded-xl text-sm">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono text-xs text-text-muted shrink-0">{o.id.slice(-8).toUpperCase()}</span>
                    <span className="text-text truncate max-w-[200px]">{o.items[0]?.product.name}</span>
                  </div>
                  <div className="flex items-center gap-3 sm:justify-end">
                    <Badge variant={o.status === "COMPLETED" ? "success" : o.status === "CANCELLED" ? "danger" : o.status === "CONFIRMED" || o.status === "READY" ? "default" : "warning"}>{o.status}</Badge>
                    <OrderActions orderId={o.id} status={o.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
}

