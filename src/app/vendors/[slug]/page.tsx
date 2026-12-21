import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Star, Package } from "lucide-react";
import { db } from "@/lib/db";
import { ProductCard, type ProductCardData } from "@/components/products/ProductCard";
import { Badge } from "@/components/ui/Badge";

interface Props { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const v = await db.vendor.findUnique({ where: { slug }, select: { name: true, description: true } });
  if (!v) return { title: "Vendor not found" };
  return { title: `${v.name} – Storefront`, description: v.description ?? undefined };
}

export default async function VendorStorefrontPage({ params }: Props) {
  const { slug } = await params;
  const vendor = await db.vendor.findUnique({
    where: { slug },
    include: {
      products: {
        where:   { status: "ACTIVE" },
        take:    24,
        orderBy: { createdAt: "desc" },
        include: { images: { orderBy: { position: "asc" }, take: 1 }, category: { select: { name: true } } },
      },
    },
  }).catch(() => null);

  if (!vendor || vendor.status !== "APPROVED") notFound();

  const cards: ProductCardData[] = vendor.products.map(p => ({
    id: p.id, name: p.name, slug: p.slug,
    priceInCents: p.priceInCents,
    imageUrl: p.images[0]?.url ?? "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=300&fit=crop",
    vendorName: vendor.name, vendorSlug: vendor.slug,
    rating: p.rating, reviewCount: p.reviewCount, stock: p.stock,
    category: p.category.name,
  }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Vendor header */}
      <div className="bg-surface border border-border rounded-2xl p-8 mb-8 flex flex-col md:flex-row items-start md:items-center gap-6">
        <div className="w-20 h-20 rounded-2xl bg-olive-100 flex items-center justify-center text-4xl font-black text-olive-700 shrink-0">
          {vendor.name.charAt(0)}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-1 flex-wrap">
            <h1 className="text-2xl font-bold text-text">{vendor.name}</h1>
            <Badge variant="success">Verified</Badge>
          </div>
          {vendor.description && <p className="text-text-muted text-sm mb-3">{vendor.description}</p>}
          <div className="flex flex-wrap items-center gap-5 text-sm text-text-muted">
            <span className="flex items-center gap-1.5"><Package className="w-4 h-4" />{vendor.products.length} products</span>
            <span className="flex items-center gap-1.5"><Star className="w-4 h-4 fill-gold text-gold" />Campus vendor</span>
          </div>
        </div>
      </div>

      <h2 className="text-xl font-bold text-text mb-5">Products</h2>
      {cards.length === 0 ? (
        <div className="bg-surface border border-border rounded-2xl p-12 text-center text-text-muted">
          No products listed yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {cards.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </div>
  );
}
