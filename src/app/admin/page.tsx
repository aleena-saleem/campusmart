import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Users, Store, Package, ShoppingCart, AlertTriangle } from "lucide-react";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { Card, CardBody } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

export const metadata: Metadata = { title: "Admin Overview" };
export const dynamic = "force-dynamic";

async function approveVendor(vendorId: string) {
  "use server";
  const { approveVendorAction } = await import("@/lib/actions/admin");
  await approveVendorAction(vendorId);
}
async function rejectVendor(vendorId: string) {
  "use server";
  const { suspendVendorAction } = await import("@/lib/actions/admin");
  await suspendVendorAction(vendorId);
}

export default async function AdminPage() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") redirect("/login");

  const [userCount, vendorCount, productCount, orderCount, pendingVendors] = await Promise.all([
    db.user.count(),
    db.vendor.count({ where: { status: "APPROVED" } }),
    db.product.count({ where: { status: "ACTIVE" } }),
    db.order.count(),
    db.vendor.findMany({
      where:   { status: "PENDING" },
      include: { user: { select: { email: true } } },
      take:    10,
    }),
  ]);

  const stats = [
    { label: "Total Users",     value: userCount.toLocaleString(),    icon: Users,        color: "text-olive-700",   bg: "bg-olive-50"   },
    { label: "Active Vendors",  value: vendorCount.toLocaleString(),  icon: Store,        color: "text-emerald-700", bg: "bg-emerald-50" },
    { label: "Active Products", value: productCount.toLocaleString(), icon: Package,      color: "text-amber-700",   bg: "bg-amber-50"   },
    { label: "Total Orders",    value: orderCount.toLocaleString(),   icon: ShoppingCart, color: "text-purple-700",  bg: "bg-purple-50"  },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-text">Platform Overview</h1>
        <p className="text-text-muted text-sm mt-1">Monitor all activity across CampusMart</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color, bg }) => (
          <Card key={label}>
            <CardBody className="flex items-center gap-4">
              <div className={`p-3 rounded-xl shrink-0 ${bg}`}>
                <Icon className={`w-5 h-5 ${color}`} />
              </div>
              <div>
                <p className="text-xs text-text-muted">{label}</p>
                <p className="text-xl font-bold text-text">{value}</p>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>

      {pendingVendors.length > 0 && (
        <Card>
          <CardBody>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-text flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                Pending Vendor Applications
              </h2>
              <Badge variant="warning">{pendingVendors.length} pending</Badge>
            </div>
            <div className="flex flex-col gap-3">
              {pendingVendors.map(v => {
                const approve = approveVendor.bind(null, v.id);
                const reject  = rejectVendor.bind(null, v.id);
                return (
                  <div key={v.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-bg rounded-xl">
                    <div>
                      <p className="text-sm font-medium text-text">{v.name}</p>
                      <p className="text-xs text-text-muted">
                        {v.user.email} · Applied {new Date(v.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <form action={approve}>
                        <button type="submit" className="px-3 py-1.5 text-xs font-medium bg-emerald-100 text-emerald-700 rounded-lg hover:bg-emerald-200 transition-colors">
                          Approve
                        </button>
                      </form>
                      <form action={reject}>
                        <button type="submit" className="px-3 py-1.5 text-xs font-medium bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors">
                          Reject
                        </button>
                      </form>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardBody>
        </Card>
      )}
    </div>
  );
}
