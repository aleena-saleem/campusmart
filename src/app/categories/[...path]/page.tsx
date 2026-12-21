import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { ProductCard, type ProductCardData } from "@/components/products/ProductCard";
import { ChevronRight } from "lucide-react";

interface Props { params: Promise<{ path: string[] }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { path } = await params;
  const cat = await db.category.findUnique({ where: { slug: path[0] } });
  if (!cat) return { title: "Category not found" };
  return { title: `${cat.name} – Products`, description: `Shop ${cat.name} on CampusMart.` };
}

export default async function CategoryPage({ params }: Props) {
  const { path } = await params;

  const cat = await db.category.findUnique({
    where: { slug: path[0] },
    include: { _count: { select: { products: true } } },
  }).catch(() => null);

  if (!cat) {
    // Category not in DB yet — show placeholder
    const name = path[0].replace(/-/g, " ").replace(/\b\w/g, l => l.toUpperCase());
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-text">{name}</h1>
        </div>
        <div className="bg-surface border border-border rounded-2xl p-16 text-center">
          <p className="text-text-muted">No products in this category yet.</p>
          <Link href="/products" className="inline-block mt-4 text-sm text-olive-700 font-medium hover:text-olive-800">
            Browse all products →
          </Link>
        </div>
      </div>
    );
  }

  const products = await db.product.findMany({
    where: { categoryId: cat.id, status: "ACTIVE" },
    take: 32,
    include: {
      images:   { orderBy: { position: "asc" }, take: 1 },
      vendor:   { select: { name: true, slug: true } },
      category: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
  }).catch(() => []);

  const cards: ProductCardData[] = products.map(p => ({
    id: p.id, name: p.name, slug: p.slug,
    priceInCents: p.priceInCents,
    imageUrl: p.images[0]?.url ?? "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=300&fit=crop",
    vendorName: p.vendor.name, vendorSlug: p.vendor.slug,
    rating: p.rating, reviewCount: p.reviewCount, stock: p.stock,
    category: p.category.name,
  }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <nav className="flex items-center gap-1.5 text-sm text-text-muted mb-6">
        <Link href="/categories" className="hover:text-text">Categories</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-text font-medium">{cat.name}</span>
      </nav>
      <div className="mb-8">
        {cat.icon && <span className="text-5xl mb-3 block">{cat.icon}</span>}
        <h1 className="text-3xl font-bold text-text">{cat.name}</h1>
        <p className="text-text-muted mt-1">{cat._count.products} products</p>
      </div>
      {cards.length === 0 ? (
        <div className="text-center py-16 text-text-muted">No products in this category yet.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {cards.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </div>
  );
}
