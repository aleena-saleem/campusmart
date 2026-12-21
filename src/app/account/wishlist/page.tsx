import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Heart } from "lucide-react";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { ProductCard, type ProductCardData } from "@/components/products/ProductCard";

export const dynamic = "force-dynamic";


export const metadata: Metadata = { title: "My Wishlist" };

export default async function WishlistPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const items = await db.wishlistItem.findMany({
    where:   { userId: session.id },
    orderBy: { createdAt: "desc" },
    include: { product: { include: { images: { take: 1, orderBy: { position: "asc" } }, vendor: { select: { name: true, slug: true } }, category: { select: { name: true } } } } },
  });

  const cards: ProductCardData[] = items.map(w => ({
    id: w.product.id, name: w.product.name, slug: w.product.slug,
    priceInCents: w.product.priceInCents,
    imageUrl: w.product.images[0]?.url ?? "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=300&fit=crop",
    vendorName: w.product.vendor.name, vendorSlug: w.product.vendor.slug,
    rating: w.product.rating, reviewCount: w.product.reviewCount, stock: w.product.stock,
    category: w.product.category.name,
  }));

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-text">My Wishlist</h1>
        <p className="text-text-muted text-sm mt-1">{cards.length} saved items</p>
      </div>
      {cards.length === 0 ? (
        <div className="bg-surface border border-border rounded-2xl p-12 text-center">
          <Heart className="w-10 h-10 text-text-faint mx-auto mb-3" />
          <p className="font-medium text-text">Your wishlist is empty</p>
          <Link href="/products" className="inline-block mt-4 text-sm text-olive-700 font-medium">Browse products →</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {cards.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </div>
  );
}

