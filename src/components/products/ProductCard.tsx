import Link from "next/link";
import Image from "next/image";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { WishlistButton } from "./WishlistButton";

export interface ProductCardData {
  id:           string;
  name:         string;
  slug:         string;
  priceInCents: number;
  imageUrl:     string;
  vendorName:   string;
  vendorSlug:   string;
  rating:       number;
  reviewCount:  number;
  stock:        number;
  category:     string;
}

function fmt(cents: number) {
  return new Intl.NumberFormat("en-PK", {
    style: "currency", currency: "PKR", maximumFractionDigits: 0,
  }).format(cents / 100);
}

const FALLBACK_IMAGE_URL =
  "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=300&fit=crop";

export function ProductCard({ product, className }: { product: ProductCardData; className?: string }) {
  const oos = product.stock === 0;
  const imageSrc = product.imageUrl?.trim() || FALLBACK_IMAGE_URL;
  return (
    <article className={cn(
      "group bg-surface border border-border rounded-2xl overflow-hidden",
      "shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200",
      className
    )}>
      {/* Image */}
      <div className="relative h-52 bg-olive-50 overflow-hidden">
        <Link href={`/products/${product.id}`} tabIndex={-1} aria-hidden>
          <Image
            src={imageSrc}
            alt={product.name}
            fill
            className={cn(
              "object-cover transition-transform duration-300 group-hover:scale-105",
              oos && "opacity-60"
            )}
            sizes="(max-width:640px) 100vw,(max-width:1024px) 50vw,25vw"
          />
        </Link>

        {/* Out of stock overlay */}
        {oos && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/40">
            <Badge variant="danger">Out of Stock</Badge>
          </div>
        )}

        {/* Wishlist button — real action */}
        <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
          <WishlistButton productId={product.id} isLoggedIn={false} compact />
        </div>
      </div>

      {/* Info */}
      <div className="p-4 flex flex-col gap-1">
        <p className="text-xs text-text-faint">
          <Link href={`/vendors/${product.vendorSlug}`} className="hover:text-olive-600 transition-colors">
            {product.vendorName}
          </Link>
        </p>

        <Link href={`/products/${product.id}`}>
          <h3 className="text-sm font-semibold text-text line-clamp-2 leading-snug hover:text-olive-700 transition-colors">
            {product.name}
          </h3>
        </Link>

        {/* Rating */}
        <div className="flex items-center gap-1 mt-0.5">
          <Star className="w-3 h-3 fill-gold text-gold" />
          <span className="text-xs font-medium">{product.rating.toFixed(1)}</span>
          <span className="text-xs text-text-faint">({product.reviewCount})</span>
        </div>

        {/* Price + low-stock badge */}
        <div className="flex items-center justify-between mt-2">
          <span className="text-base font-bold text-text">{fmt(product.priceInCents)}</span>
          {product.stock > 0 && product.stock <= 5 && (
            <Badge variant="warning">Only {product.stock} left</Badge>
          )}
        </div>
      </div>
    </article>
  );
}
