"use client";

import { useState } from "react";
import { Heart } from "lucide-react";
import { toggleWishlistAction } from "@/lib/actions/products";
import { cn } from "@/lib/utils";

interface Props { productId: string; isLoggedIn: boolean; saved?: boolean }

export function WishlistButton({ productId, isLoggedIn, saved: initial = false }: Props) {
  const [saved,   setSaved]   = useState(initial);
  const [loading, setLoading] = useState(false);

  const toggle = async () => {
    if (!isLoggedIn) { window.location.href = "/login"; return; }
    setLoading(true);
    await toggleWishlistAction(productId);
    setSaved(s => !s);
    setLoading(false);
  };

  return (
    <button
      onClick={toggle}
      disabled={loading}
      aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
      className={cn(
        "p-3 rounded-xl border transition-colors disabled:opacity-50",
        saved
          ? "border-red-300 bg-red-50 text-red-500 hover:bg-red-100"
          : "border-border text-text-muted hover:border-red-300 hover:text-red-400"
      )}
    >
      <Heart className={cn("w-5 h-5", saved && "fill-current")} />
    </button>
  );
}
