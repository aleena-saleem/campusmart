"use client";

import { useRouter, useSearchParams } from "next/navigation";

export function SortSelect({ value }: { value: string }) {
  const router       = useRouter();
  const searchParams = useSearchParams();

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("sort", e.target.value);
    params.delete("cursor");
    router.push(`/products?${params.toString()}`);
  };

  return (
    <select
      value={value}
      onChange={handleChange}
      className="text-sm border border-border rounded-xl px-3 py-1.5 bg-surface focus:outline-none focus:ring-2 focus:ring-gold text-text"
    >
      <option value="newest">Newest</option>
      <option value="price_asc">Price: Low → High</option>
      <option value="price_desc">Price: High → Low</option>
      <option value="rating">Top Rated</option>
    </select>
  );
}
