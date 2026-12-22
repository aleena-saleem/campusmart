import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { ProductCard, type ProductCardData } from "@/components/products/ProductCard";
import { ProductFilters } from "@/components/products/ProductFilters";
import { SortSelect } from "@/components/products/SortSelect";
import { Package } from "lucide-react";
import { Suspense } from "react";

export const dynamic = "force-dynamic";


export const metadata: Metadata = {
  title: "Browse Products",
  description: "Search and filter thousands of products from campus vendors.",
};

interface PageProps {
  searchParams: Promise<Record<string, string | undefined>>;
}

const PAGE_SIZE = 16;

export default async function ProductsPage({ searchParams }: PageProps) {
  const sp       = await searchParams;
  const q        = sp.q        ?? "";
  const category = sp.category ?? "";
  const sort     = sp.sort     ?? "newest";
  const cursor   = sp.cursor;
  const minP     = sp.minPrice ? Number(sp.minPrice) * 100 : undefined;
  const maxP     = sp.maxPrice ? Number(sp.maxPrice) * 100 : undefined;

  const categories = await db.category.findMany({ orderBy: { name: "asc" } }).catch(() => []);

  const baseWhere = {
    status: "ACTIVE" as const,
    ...(q && {
      OR: [
        { name:        { contains: q, mode: "insensitive" as const } },
        { description: { contains: q, mode: "insensitive" as const } },
      ],
    }),
    ...(category && { category: { slug: category } }),
    ...((minP !== undefined || maxP !== undefined) && {
      priceInCents: {
        ...(minP !== undefined && { gte: minP }),
        ...(maxP !== undefined && { lte: maxP }),
      },
    }),
  };

  // Keyset cursor
  let cursorWhere = {};
  if (cursor) {
    const parts = cursor.split("_");
    const cd    = parts[0];
    const ci    = parts.slice(1).join("_");
    cursorWhere = {
      OR: [
        { createdAt: { lt: new Date(cd) } },
        { createdAt: { equals: new Date(cd) }, id: { lt: ci } },
      ],
    };
  }

  const where = { ...baseWhere, ...cursorWhere };

  const orderBy =
    sort === "price_asc"  ? [{ priceInCents: "asc"  as const }] :
    sort === "price_desc" ? [{ priceInCents: "desc" as const }] :
    sort === "rating"     ? [{ rating: "desc"       as const }] :
                            [{ createdAt: "desc"    as const }, { id: "desc" as const }];

  const [rows, total] = await Promise.all([
    db.product.findMany({
      where,
      orderBy,
      take: PAGE_SIZE + 1,
      include: {
        images:   { orderBy: { position: "asc" }, take: 1 },
        vendor:   { select: { name: true, slug: true } },
        category: { select: { name: true } },
      },
    }).catch(() => []),
    db.product.count({ where: { status: "ACTIVE" } }).catch(() => 0),
  ]);

  const hasMore  = rows.length > PAGE_SIZE;
  const products = hasMore ? rows.slice(0, PAGE_SIZE) : rows;
  const last     = products[products.length - 1];
  const nextCursor = hasMore && last
    ? `${last.createdAt.toISOString()}_${last.id}`
    : null;

  const cards: ProductCardData[] = products.map(p => ({
    id:           p.id,
    name:         p.name,
    slug:         p.slug,
    priceInCents: p.priceInCents,
    imageUrl:     p.images[0]?.url?.trim() || "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=300&fit=crop",
    vendorName:   p.vendor.name,
    vendorSlug:   p.vendor.slug,
    rating:       p.rating,
    reviewCount:  p.reviewCount,
    stock:        p.stock,
    category:     p.category.name,
  }));

  const buildUrl = (extra: Record<string, string | null | undefined>) => {
    const params = new URLSearchParams();
    if (q)        params.set("q",        q);
    if (category) params.set("category", category);
    if (sort !== "newest") params.set("sort", sort);
    if (sp.minPrice) params.set("minPrice", sp.minPrice!);
    if (sp.maxPrice) params.set("maxPrice", sp.maxPrice!);
    Object.entries(extra).forEach(([k, v]) => {
      if (v != null) params.set(k, v); else params.delete(k);
    });
    return `/products?${params.toString()}`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-text">All Products</h1>
        <p className="text-text-muted mt-1 text-sm">{total.toLocaleString()} products from verified campus vendors</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        <aside className="w-full lg:w-60 shrink-0">
          <Suspense fallback={<div className="h-96 skeleton rounded-2xl" />}>
            <ProductFilters categories={categories} />
          </Suspense>
        </aside>

        <div className="flex-1 min-w-0">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
            <p className="text-sm text-text-muted">
              {q && <span>Results for <strong className="text-text">&ldquo;{q}&rdquo;</strong> · </span>}
              Showing {products.length} of {total.toLocaleString()}
            </p>
            <div className="flex items-center gap-2">
              <span className="text-sm text-text-muted">Sort:</span>
              <Suspense fallback={null}>
                <SortSelect value={sort} />
              </Suspense>
            </div>
          </div>

          {cards.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <Package className="w-12 h-12 text-text-faint mb-4" />
              <h3 className="text-lg font-semibold text-text">No products found</h3>
              <p className="text-text-muted mt-1 text-sm max-w-sm">
                {q
                  ? `No results for "${q}". Try different keywords or browse all categories.`
                  : "No products match your filters. Try removing some filters."}
              </p>
              <div className="flex gap-3 mt-5">
                <Link href="/products" className="text-sm text-olive-700 hover:text-olive-800 font-medium border border-olive-300 px-4 py-2 rounded-xl hover:bg-olive-50 transition-colors">
                  Clear all filters
                </Link>
                <Link href="/categories" className="text-sm text-text-muted hover:text-text px-4 py-2 rounded-xl border border-border hover:bg-bg transition-colors">
                  Browse categories
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {cards.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          )}

          {/* Pagination */}
          <div className="flex items-center justify-between mt-10">
            {cursor ? (
              <Link href={buildUrl({ cursor: null })} className="text-sm font-medium text-text-muted hover:text-text">
                ← First page
              </Link>
            ) : <span />}
            {nextCursor && (
              <Link
                href={buildUrl({ cursor: nextCursor })}
                className="ml-auto inline-flex items-center gap-2 bg-olive-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-olive-800 transition-colors"
              >
                Next page →
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
