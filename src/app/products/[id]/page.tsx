import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Star, Heart, ChevronRight, Store, Package } from "lucide-react";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { Badge } from "@/components/ui/Badge";
import { ReserveButton } from "@/components/products/ReserveButton";
import { WishlistButton } from "@/components/products/WishlistButton";
import { ReviewForm } from "@/components/products/ReviewForm";

interface Props { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const p = await db.product.findUnique({ where: { id }, select: { name: true, description: true, vendor: { select: { name: true } } } });
  if (!p) return { title: "Product not found" };
  return {
    title: p.name,
    description: p.description ?? `Buy ${p.name} from ${p.vendor.name} on CampusMart.`,
  };
}

const fmt = (c: number) => new Intl.NumberFormat("en-PK", { style: "currency", currency: "PKR", maximumFractionDigits: 0 }).format(c / 100);

export default async function ProductDetailPage({ params }: Props) {
  const { id } = await params;

  const [product, session] = await Promise.all([
    db.product.findUnique({
      where: { id },
      include: {
        images:   { orderBy: { position: "asc" } },
        vendor:   { select: { id: true, name: true, slug: true } },
        category: { select: { name: true, slug: true } },
        reviews:  { include: { user: { select: { firstName: true, lastName: true } } }, orderBy: { createdAt: "desc" }, take: 10 },
      },
    }).catch(() => null),
    getSession(),
  ]);

  if (!product || product.status !== "ACTIVE") notFound();

  const mainImg = product.images[0]?.url ?? "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&h=600&fit=crop";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm text-text-muted mb-8 flex-wrap">
        <Link href="/" className="hover:text-text transition-colors">Home</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href="/products" className="hover:text-text transition-colors">Products</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href={`/categories/${product.category.slug}`} className="hover:text-text transition-colors">{product.category.name}</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-text font-medium truncate max-w-[200px]">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Images */}
        <div className="flex flex-col gap-3">
          <div className="relative aspect-square rounded-2xl overflow-hidden bg-olive-50 border border-border">
            <Image src={mainImg} alt={product.name} fill className="object-cover" sizes="(max-width:1024px) 100vw,50vw" priority />
          </div>
          {product.images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {product.images.map((img, i) => (
                <div key={img.id} className="relative w-20 h-20 shrink-0 rounded-xl overflow-hidden border border-border bg-olive-50">
                  <Image src={img.url} alt={`${product.name} ${i + 1}`} fill className="object-cover" sizes="80px" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="flex flex-col gap-5">
          <div>
            <Link href={`/vendors/${product.vendor.slug}`} className="inline-flex items-center gap-1.5 text-sm text-olive-700 hover:text-olive-800 font-medium mb-2">
              <Store className="w-3.5 h-3.5" />{product.vendor.name}
            </Link>
            <h1 className="text-2xl sm:text-3xl font-bold text-text leading-snug">{product.name}</h1>
            <div className="flex items-center gap-2 mt-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className={`w-4 h-4 ${i < Math.round(product.rating) ? "fill-gold text-gold" : "fill-border text-border"}`} />
              ))}
              <span className="text-sm font-medium">{product.rating.toFixed(1)}</span>
              <span className="text-sm text-text-muted">({product.reviewCount} reviews)</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-3xl font-bold text-text">{fmt(product.priceInCents)}</span>
            {product.stock === 0 && <Badge variant="danger">Out of Stock</Badge>}
            {product.stock > 0 && product.stock <= 5 && <Badge variant="warning">Only {product.stock} left</Badge>}
          </div>

          {product.description && (
            <p className="text-sm text-text-muted leading-relaxed">{product.description}</p>
          )}

          {product.stock > 0 && (
            <p className="text-sm text-emerald-600 font-medium flex items-center gap-1.5">
              <Package className="w-4 h-4" /> {product.stock} in stock
            </p>
          )}

          {/* Live stock — CSR component */}
          <div className="flex flex-col sm:flex-row gap-3">
            <ReserveButton productId={product.id} stock={product.stock} isLoggedIn={!!session} />
            <WishlistButton productId={product.id} isLoggedIn={!!session} />
          </div>

          <div className="flex items-center gap-2 pt-4 border-t border-border text-sm">
            <span className="text-text-muted">Category:</span>
            <Link href={`/categories/${product.category.slug}`} className="text-olive-700 hover:text-olive-800 font-medium">
              {product.category.name}
            </Link>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section className="mt-16">
        <h2 className="text-xl font-bold text-text mb-6">Customer Reviews</h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 flex flex-col gap-4">
            {product.reviews.length === 0 ? (
              <div className="bg-surface border border-border rounded-2xl p-8 text-center">
                <Star className="w-8 h-8 text-text-faint mx-auto mb-2" />
                <p className="text-text-muted">No reviews yet. Be the first!</p>
              </div>
            ) : product.reviews.map(r => (
              <div key={r.id} className="bg-surface border border-border rounded-2xl p-5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-text">{r.user.firstName} {r.user.lastName.charAt(0)}.</span>
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={`w-3.5 h-3.5 ${i < r.rating ? "fill-gold text-gold" : "fill-border text-border"}`} />
                    ))}
                  </div>
                </div>
                {r.body && <p className="text-sm text-text-muted leading-relaxed">{r.body}</p>}
                <p className="text-xs text-text-faint mt-2">{new Date(r.createdAt).toLocaleDateString()}</p>
              </div>
            ))}
          </div>
          {session && (
            <div>
              <ReviewForm productId={product.id} />
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
