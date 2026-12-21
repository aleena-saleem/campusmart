import type { Metadata } from "next";
import Link from "next/link";
import { Star, Package, Store } from "lucide-react";
import { db } from "@/lib/db";
import { Badge } from "@/components/ui/Badge";

export const dynamic = "force-dynamic";


export const metadata: Metadata = { title: "All Vendors", description: "Browse verified student vendors on CampusMart." };
export const revalidate = 300;

export default async function VendorsPage() {
  const vendors = await db.vendor.findMany({
    where:   { status: "APPROVED" },
    orderBy: { name: "asc" },
    include: { _count: { select: { products: true } } },
  }).catch(() => []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-text">Campus Vendors</h1>
        <p className="text-text-muted mt-1">{vendors.length} verified student-run stores</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {vendors.length === 0 ? (
          <div className="col-span-3 bg-surface border border-border rounded-2xl p-16 text-center">
            <Store className="w-12 h-12 text-text-faint mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-text mb-2">No vendors yet</h3>
            <p className="text-text-muted text-sm mb-6">Be the first vendor on CampusMart!</p>
            <Link href="/register" className="inline-flex items-center gap-2 bg-olive-700 text-white font-semibold px-5 py-2.5 rounded-xl text-sm hover:bg-olive-800 transition-colors">
              Apply as Vendor
            </Link>
          </div>
        ) : vendors.map(v => (
          <Link key={v.id} href={`/vendors/${v.slug}`}
            className="flex flex-col gap-4 p-6 bg-surface border border-border rounded-2xl hover:border-olive-300 hover:shadow-sm hover:-translate-y-0.5 transition-all group">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-olive-100 flex items-center justify-center text-2xl font-black text-olive-700 shrink-0">
                {v.name.charAt(0)}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-semibold text-text group-hover:text-olive-700 transition-colors">{v.name}</h2>
                  <Badge variant="success">Verified</Badge>
                </div>
                <div className="flex items-center gap-1 text-xs text-text-muted mt-0.5">
                  <Star className="w-3 h-3 fill-gold text-gold" /> Approved vendor
                </div>
              </div>
            </div>
            {v.description && <p className="text-sm text-text-muted line-clamp-2">{v.description}</p>}
            <div className="flex items-center gap-1.5 text-xs text-text-faint mt-auto">
              <Package className="w-3.5 h-3.5" />{v._count.products} products
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
