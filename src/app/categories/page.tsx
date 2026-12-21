import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "All Categories",
  description: "Browse all product categories on CampusMart.",
};

// Default categories shown when DB is empty / not yet seeded
const DEFAULT_CATEGORIES = [
  { slug: "electronics",   name: "Electronics",   icon: "💻" },
  { slug: "books",         name: "Books",         icon: "📚" },
  { slug: "clothing",      name: "Clothing",      icon: "👕" },
  { slug: "furniture",     name: "Furniture",     icon: "🪑" },
  { slug: "stationery",    name: "Stationery",    icon: "✏️" },
  { slug: "food-drinks",   name: "Food & Drinks", icon: "☕" },
  { slug: "sports",        name: "Sports",        icon: "⚽" },
  { slug: "accessories",   name: "Accessories",   icon: "🎒" },
];

export default async function CategoriesPage() {
  const dbCategories = await db.category.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { products: true } } },
  }).catch(() => []);

  // If DB has categories, use them; otherwise show defaults
  const categories = dbCategories.length > 0
    ? dbCategories.map(c => ({ slug: c.slug, name: c.name, icon: c.icon ?? "🛍️", count: c._count.products }))
    : DEFAULT_CATEGORIES.map(c => ({ ...c, count: 0 }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-text">All Categories</h1>
        <p className="text-text-muted mt-1">Find exactly what you need</p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
        {categories.map(cat => (
          <Link
            key={cat.slug}
            href={`/categories/${cat.slug}`}
            className="flex flex-col items-center gap-3 p-6 bg-surface border border-border rounded-2xl hover:border-olive-300 hover:shadow-sm hover:-translate-y-0.5 transition-all group"
          >
            <span className="text-4xl">{cat.icon}</span>
            <div className="text-center">
              <p className="text-sm font-semibold text-text group-hover:text-olive-700 transition-colors">
                {cat.name}
              </p>
              <p className="text-xs text-text-muted mt-0.5">
                {cat.count > 0 ? `${cat.count} products` : "Browse"}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
