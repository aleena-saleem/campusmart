"use client";

import { useState } from "react";
import { Heart, Loader2 } from "lucide-react";
import { toggleWishlistAction } from "@/lib/actions/products";
import { cn } from "@/lib/utils";

interface Props {
  productId:   string;
  isLoggedIn:  boolean;
  saved?:      boolean;
  /** compact = small floating button on product card */
  compact?:    boolean;
}

export function WishlistButton({ productId, isLoggedIn, saved: initial = false, compact = false }: Props) {
  const [saved,   setSaved]   = useState(initial);
  const [loading, setLoading] = useState(false);

  const toggle = async (e: React.MouseEvent) => {
    e.preventDefault(); // prevent Link navigation when inside a card
    e.stopPropagation();
    if (!isLoggedIn) { window.location.href = "/login"; return; }
    setLoading(true);
    await toggleWishlistAction(productId);
    setSaved(s => !s);
    setLoading(false);
  };

  if (compact) {
    // Small floating button used on product cards
    return (
      <button
        onClick={toggle}
        disabled={loading}
        aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
        className={cn(
          "p-1.5 rounded-full backdrop-blur-sm shadow transition-colors disabled:opacity-50",
          saved ? "bg-red-500 text-white" : "bg-white/90 text-text-muted hover:text-red-500"
        )}
      >
        {loading
          ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
          : <Heart className={cn("w-3.5 h-3.5", saved && "fill-current")} />
        }
      </button>
    );
  }

  // Full button used on product detail page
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
      {loading
        ? <Loader2 className="w-5 h-5 animate-spin" />
        : <Heart className={cn("w-5 h-5", saved && "fill-current")} />
      }
    </button>
  );
}
