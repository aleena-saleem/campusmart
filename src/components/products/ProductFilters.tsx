"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface Category { id: string; name: string; slug: string; icon?: string | null }

interface Props { categories: Category[] }

export function ProductFilters({ categories }: Props) {
  const router       = useRouter();
  const searchParams = useSearchParams();

  const current = useCallback(
    (key: string) => searchParams.get(key) ?? "",
    [searchParams]
  );

  const update = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) params.set(key, value);
      else        params.delete(key);
      params.delete("cursor"); // reset pagination on filter change
      router.push(`/products?${params.toString()}`);
    },
    [router, searchParams]
  );

  const clearAll = () => router.push("/products");
  const hasFilters = !!(current("category") || current("minPrice") || current("maxPrice") || current("q"));

  return (
    <div className="bg-surface border border-border rounded-2xl p-5 sticky top-24 flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-text">Filters</h2>
        {hasFilters && (
          <button onClick={clearAll} className="text-xs text-olive-700 hover:text-olive-800 flex items-center gap-1">
            <X className="w-3 h-3" /> Clear all
          </button>
        )}
      </div>

      {/* Search */}
      <div>
        <label className="text-xs font-semibold text-text-muted uppercase tracking-wide mb-2 block">Search</label>
        <form onSubmit={e => { e.preventDefault(); update("q", (e.currentTarget.elements.namedItem("q") as HTMLInputElement).value); }}>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-faint pointer-events-none" />
            <input
              name="q"
              defaultValue={current("q")}
              placeholder="Search products…"
              className="w-full pl-8 pr-3 py-2 text-sm border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-gold bg-bg"
            />
          </div>
        </form>
      </div>

      {/* Category */}
      <div>
        <label className="text-xs font-semibold text-text-muted uppercase tracking-wide mb-2 block">Category</label>
        <div className="flex flex-col gap-1 max-h-56 overflow-y-auto pr-1">
          <button
            onClick={() => update("category", "")}
            className={cn(
              "text-left text-sm px-2 py-1.5 rounded-lg transition-colors",
              !current("category") ? "bg-olive-100 text-olive-800 font-medium" : "text-text-muted hover:bg-bg"
            )}
          >
            All categories
          </button>
          {categories.map(c => (
            <button
              key={c.id}
              onClick={() => update("category", c.slug)}
              className={cn(
                "text-left text-sm px-2 py-1.5 rounded-lg transition-colors flex items-center gap-2",
                current("category") === c.slug ? "bg-olive-100 text-olive-800 font-medium" : "text-text-muted hover:bg-bg"
              )}
            >
              {c.icon && <span>{c.icon}</span>}
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {/* Price range */}
      <div>
        <label className="text-xs font-semibold text-text-muted uppercase tracking-wide mb-2 block">Price (PKR)</label>
        <div className="flex gap-2">
          <input
            type="number"
            placeholder="Min"
            defaultValue={current("minPrice")}
            onBlur={e => update("minPrice", e.target.value)}
            className="w-full px-2 py-1.5 text-sm border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-gold bg-bg"
          />
          <input
            type="number"
            placeholder="Max"
            defaultValue={current("maxPrice")}
            onBlur={e => update("maxPrice", e.target.value)}
            className="w-full px-2 py-1.5 text-sm border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-gold bg-bg"
          />
        </div>
      </div>
    </div>
  );
}
