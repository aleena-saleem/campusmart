import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PlusCircle, Edit, Package } from "lucide-react";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export const dynamic = "force-dynamic";


export const metadata: Metadata = { title: "My Products" };

const fmt = (c: number) => new Intl.NumberFormat("en-PK", { style: "currency", currency: "PKR", maximumFractionDigits: 0 }).format(c / 100);

export default async function VendorProductsPage() {
  const session = await getSession();
  if (!session || session.role !== "VENDOR") redirect("/login");

  const vendor = await db.vendor.findUnique({ where: { userId: session.id } });
  if (!vendor) redirect("/register");

  const products = await db.product.findMany({
    where:   { vendorId: vendor.id },
    orderBy: { createdAt: "desc" },
    include: { category: { select: { name: true } }, images: { take: 1, orderBy: { position: "asc" } } },
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-text">My Products</h1>
          <p className="text-text-muted text-sm mt-1">{products.length} products listed</p>
        </div>
        <Link href="/vendor/products/new">
          <Button><PlusCircle className="w-4 h-4" /> Add Product</Button>
        </Link>
      </div>

      {products.length === 0 ? (
        <div className="bg-surface border border-border rounded-2xl p-12 text-center">
          <Package className="w-10 h-10 text-text-faint mx-auto mb-3" />
          <p className="font-medium text-text">No products yet</p>
          <Link href="/vendor/products/new" className="inline-block mt-4 text-sm text-olive-700 font-medium">Add your first product →</Link>
        </div>
      ) : (
        <div className="bg-surface border border-border rounded-2xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-bg">
              <tr>
                {["Product","Price","Stock","Status",""].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-text-muted uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {products.map(p => (
                <tr key={p.id} className="hover:bg-bg transition-colors">
                  <td className="px-5 py-4">
                    <p className="font-medium text-text line-clamp-1">{p.name}</p>
                    <p className="text-xs text-text-muted">{p.category.name}</p>
                  </td>
                  <td className="px-5 py-4 hidden sm:table-cell">{fmt(p.priceInCents)}</td>
                  <td className="px-5 py-4 hidden md:table-cell">{p.stock}</td>
                  <td className="px-5 py-4">
                    <Badge variant={p.status === "ACTIVE" ? "success" : p.status === "DRAFT" ? "warning" : "outline"}>
                      {p.status}
                    </Badge>
                  </td>
                  <td className="px-5 py-4">
                    <Link href={`/vendor/products/${p.id}/edit`} className="p-1.5 rounded-lg text-text-muted hover:text-text hover:bg-bg transition-colors inline-flex" aria-label="Edit">
                      <Edit className="w-4 h-4" />
                    </Link>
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

