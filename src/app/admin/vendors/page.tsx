import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { Badge } from "@/components/ui/Badge";

export const metadata: Metadata = { title: "Manage Vendors" };
export const dynamic = "force-dynamic";

const statusVariant: Record<string, "success" | "warning" | "danger"> = {
  APPROVED: "success",
  PENDING:  "warning",
  SUSPENDED: "danger",
};

async function approveVendor(vendorId: string) {
  "use server";
  const { approveVendorAction } = await import("@/lib/actions/admin");
  await approveVendorAction(vendorId);
}
async function suspendVendor(vendorId: string) {
  "use server";
  const { suspendVendorAction } = await import("@/lib/actions/admin");
  await suspendVendorAction(vendorId);
}

export default async function AdminVendorsPage() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") redirect("/login");

  const vendors = await db.vendor.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      user:   { select: { email: true } },
      _count: { select: { products: true } },
    },
  });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-text">Manage Vendors</h1>
        <p className="text-text-muted text-sm mt-1">{vendors.length} vendors total</p>
      </div>

      <div className="bg-surface border border-border rounded-2xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="border-b border-border bg-bg">
            <tr>
              {["Vendor", "Email", "Products", "Status", "Actions"].map(h => (
                <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-text-muted uppercase tracking-wide">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {vendors.map(v => {
              const approve = approveVendor.bind(null, v.id);
              const suspend = suspendVendor.bind(null, v.id);
              return (
                <tr key={v.id} className="hover:bg-bg transition-colors">
                  <td className="px-5 py-4">
                    <p className="font-medium text-text">{v.name}</p>
                    <p className="text-xs text-text-muted">{new Date(v.createdAt).toLocaleDateString()}</p>
                  </td>
                  <td className="px-5 py-4 text-text-muted text-xs hidden md:table-cell">{v.user.email}</td>
                  <td className="px-5 py-4 hidden sm:table-cell">{v._count.products}</td>
                  <td className="px-5 py-4">
                    <Badge variant={statusVariant[v.status]}>{v.status}</Badge>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex gap-2">
                      {v.status !== "APPROVED" && (
                        <form action={approve}>
                          <button type="submit" className="px-2.5 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors">
                            Approve
                          </button>
                        </form>
                      )}
                      {v.status !== "SUSPENDED" && (
                        <form action={suspend}>
                          <button type="submit" className="px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                            Suspend
                          </button>
                        </form>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
