import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { TrendingUp, ShoppingCart, Users } from "lucide-react";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { Card, CardBody } from "@/components/ui/Card";

export const dynamic = "force-dynamic";


export const metadata: Metadata = { title: "Reports" };

const fmt = (c: number) => new Intl.NumberFormat("en-PK", { style: "currency", currency: "PKR", maximumFractionDigits: 0 }).format(c / 100);

export default async function AdminReportsPage() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") redirect("/login");

  const now   = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);

  const [monthOrders, monthRevenue, monthUsers] = await Promise.all([
    db.order.count({ where: { createdAt: { gte: start } } }),
    db.order.aggregate({ where: { createdAt: { gte: start }, status: "COMPLETED" }, _sum: { totalInCents: true } }),
    db.user.count({ where: { createdAt: { gte: start } } }),
  ]);

  const topProducts = await db.orderItem.groupBy({
    by: ["productId"],
    _sum: { quantity: true },
    orderBy: { _sum: { quantity: "desc" } },
    take: 5,
  });

  const productDetails = await db.product.findMany({
    where: { id: { in: topProducts.map((t: { productId: string }) => t.productId) } },
    select: { id: true, name: true },
  });

  const topWithNames = topProducts.map((t: { productId: string; _sum: { quantity: number | null } }) => ({
    ...t,
    name: productDetails.find((p: { id: string; name: string }) => p.id === t.productId)?.name ?? "Unknown",
  }));

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-text">Reports</h1>
        <p className="text-text-muted text-sm mt-1">Platform analytics for {now.toLocaleString("default", { month: "long", year: "numeric" })}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: "Revenue This Month", value: fmt(monthRevenue._sum.totalInCents ?? 0), icon: TrendingUp },
          { label: "Orders This Month",  value: monthOrders.toString(),                   icon: ShoppingCart },
          { label: "New Users",          value: monthUsers.toString(),                    icon: Users },
        ].map(({ label, value, icon: Icon }) => (
          <Card key={label}>
            <CardBody className="flex items-center gap-4">
              <div className="p-3 bg-olive-50 rounded-xl shrink-0"><Icon className="w-5 h-5 text-olive-700" /></div>
              <div><p className="text-xs text-text-muted">{label}</p><p className="text-xl font-bold text-text">{value}</p></div>
            </CardBody>
          </Card>
        ))}
      </div>

      <Card>
        <CardBody>
          <h2 className="text-base font-semibold text-text mb-4">Top Products This Month</h2>
          <div className="flex flex-col gap-2">
            {topWithNames.map((t: { productId: string; name: string; _sum: { quantity: number | null } }, i: number) => (
              <div key={t.productId} className="flex items-center gap-3 p-3 bg-bg rounded-xl text-sm">
                <span className="w-6 h-6 rounded-full bg-olive-100 flex items-center justify-center text-xs font-bold text-olive-700">{i + 1}</span>
                <span className="flex-1 text-text truncate">{t.name}</span>
                <span className="text-text-muted">{t._sum.quantity} sold</span>
              </div>
            ))}
            {topWithNames.length === 0 && <p className="text-sm text-text-muted text-center py-4">No sales data yet.</p>}
          </div>
        </CardBody>
      </Card>
    </div>
  );
}

