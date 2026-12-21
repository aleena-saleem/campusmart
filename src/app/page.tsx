import Link from "next/link";
import { ArrowRight, ShoppingBag, Store, Star, Shield, Zap, Search, CheckCircle } from "lucide-react";
import { ProductCard, type ProductCardData } from "@/components/products/ProductCard";
import { db } from "@/lib/db";

export const revalidate = 60;

// ── Fallback data shown when the database is empty ───────────────────────────
const FALLBACK_CATEGORIES = [
  { slug: "electronics",   name: "Electronics",   icon: "💻", count: 0 },
  { slug: "books",         name: "Books",         icon: "📚", count: 0 },
  { slug: "clothing",      name: "Clothing",      icon: "👕", count: 0 },
  { slug: "furniture",     name: "Furniture",     icon: "🪑", count: 0 },
  { slug: "stationery",    name: "Stationery",    icon: "✏️", count: 0 },
  { slug: "food-drinks",   name: "Food & Drinks", icon: "☕", count: 0 },
  { slug: "sports",        name: "Sports",        icon: "⚽", count: 0 },
  { slug: "accessories",   name: "Accessories",   icon: "🎒", count: 0 },
];

export default async function HomePage() {
  // ── Fetch data — all queries are safe even on empty DB ───────────────────
  const [dbCategories, dbProducts, dbVendors] = await Promise.all([
    db.category.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { products: true } } },
    }).catch(() => []),
    db.product.findMany({
      where:   { status: "ACTIVE" },
      take:    4,
      orderBy: { createdAt: "desc" },
      include: {
        images:   { orderBy: { position: "asc" }, take: 1 },
        vendor:   { select: { name: true, slug: true } },
        category: { select: { name: true } },
      },
    }).catch(() => []),
    db.vendor.findMany({
      where:   { status: "APPROVED" },
      take:    3,
      orderBy: { name: "asc" },
      include: { _count: { select: { products: true } } },
    }).catch(() => []),
  ]);

  const categories = dbCategories.length > 0
    ? dbCategories.map(c => ({ slug: c.slug, name: c.name, icon: c.icon ?? "🛍️", count: c._count.products }))
    : FALLBACK_CATEGORIES;

  const featuredProducts: ProductCardData[] = dbProducts.map(p => ({
    id:           p.id,
    name:         p.name,
    slug:         p.slug,
    priceInCents: p.priceInCents,
    imageUrl:     p.images[0]?.url ?? "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=300&fit=crop",
    vendorName:   p.vendor.name,
    vendorSlug:   p.vendor.slug,
    rating:       p.rating,
    reviewCount:  p.reviewCount,
    stock:        p.stock,
    category:     p.category.name,
  }));

  const dbEmpty = dbProducts.length === 0;

  return (
    <>
      {/* ══════════════════════════════════════════════════════════════
          HERO
      ══════════════════════════════════════════════════════════════ */}
      <section
        className="relative min-h-[88vh] flex flex-col items-center justify-center text-center px-4 overflow-hidden"
        style={{ background: "linear-gradient(135deg, #1a1a08 0%, #2a2a10 30%, #111108 60%, #0a0a04 100%)" }}
      >
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: "radial-gradient(ellipse 70% 60% at 50% 40%, rgba(107,107,26,0.18) 0%, transparent 70%)" }} />
        <div className="absolute inset-0 pointer-events-none opacity-[0.04]"
          style={{ backgroundImage: "linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px)", backgroundSize: "60px 60px" }} />

        <div className="relative z-10 max-w-4xl mx-auto flex flex-col items-center gap-6">
          <div className="inline-flex items-center gap-2 border border-gold/30 rounded-full px-4 py-1.5 text-xs font-medium text-gold/80 tracking-widest uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-gold animate-pulse" />
            University Marketplace · Pakistan
          </div>

          <h1 className="text-5xl sm:text-6xl md:text-7xl font-bold text-white leading-[1.05] tracking-tight">
            Your Campus,
            <br />
            <span className="font-serif italic" style={{ color: "transparent", WebkitTextStroke: "1px rgba(200,168,75,0.7)" }}>
              Your Marketplace
            </span>
          </h1>

          <p className="font-serif italic text-white/50 text-lg sm:text-xl max-w-xl leading-relaxed">
            Discover, reserve and sell products across the entire university campus — from textbooks to tech, all in one place.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-3 mt-2">
            <Link href="/products" className="inline-flex items-center gap-2.5 bg-gold text-[#111108] font-semibold px-7 py-3.5 rounded-xl text-sm hover:bg-gold-light transition-colors shadow-lg shadow-gold/20">
              <ShoppingBag className="w-4 h-4" /> Start Shopping
            </Link>
            <Link href="/register" className="inline-flex items-center gap-2.5 border border-white/20 text-white/80 font-medium px-7 py-3.5 rounded-xl text-sm hover:bg-white/5 hover:border-white/40 transition-colors">
              <Store className="w-4 h-4" /> Become a Vendor
            </Link>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 mt-4 text-xs text-white/35">
            <span className="flex items-center gap-1.5"><Star className="w-3.5 h-3.5 fill-gold text-gold" /> 10,000+ students</span>
            <span className="w-px h-3 bg-white/20" />
            <span>50+ verified vendors</span>
            <span className="w-px h-3 bg-white/20" />
            <span>5,000+ orders fulfilled</span>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-24 pointer-events-none"
          style={{ background: "linear-gradient(to bottom, transparent, #f9f9f6)" }} />
      </section>

      {/* ══════════════════════════════════════════════════════════════
          SEARCH BAR
      ══════════════════════════════════════════════════════════════ */}
      <section className="relative -mt-6 z-10 max-w-2xl mx-auto px-4">
        <form action="/products" method="GET" className="flex items-center gap-3 bg-white border border-border rounded-2xl px-5 py-3.5 shadow-xl">
          <Search className="w-5 h-5 text-text-faint shrink-0" />
          <input
            type="search"
            name="q"
            placeholder="Search for textbooks, electronics, handmade goods…"
            className="flex-1 text-sm bg-transparent outline-none text-text placeholder:text-text-faint"
          />
          <button type="submit" className="shrink-0 bg-olive-700 text-white text-sm font-semibold px-5 py-2 rounded-xl hover:bg-olive-800 transition-colors">
            Search
          </button>
        </form>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          HOW IT WORKS
      ══════════════════════════════════════════════════════════════ */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="text-center mb-14">
          <p className="text-xs uppercase tracking-widest text-gold font-semibold mb-3">Simple Process</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-text">How It Works</h2>
          <p className="font-serif italic text-text-muted mt-3 text-lg">Three simple steps to buy or sell on CampusMart</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
          <div className="hidden md:block absolute top-10 left-[calc(16.6%+1rem)] right-[calc(16.6%+1rem)] h-px bg-gradient-to-r from-transparent via-border-dark to-transparent" />
          {[
            { step: "01", icon: Search,       title: "Browse & Discover",  desc: "Search thousands of products from verified student vendors. Filter by category, price, or rating to find exactly what you need." },
            { step: "02", icon: CheckCircle,  title: "Reserve Instantly",  desc: "Reserve your item with our atomic stock system — no double bookings. Your reservation is confirmed in real-time." },
            { step: "03", icon: Zap,          title: "Collect on Campus",  desc: "Coordinate with the vendor for on-campus pickup or delivery. Fast, convenient and entirely within your university." },
          ].map(({ step, icon: Icon, title, desc }) => (
            <div key={step} className="relative flex flex-col items-center text-center p-8 bg-white border border-border rounded-2xl shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-200 group">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-olive-700 text-white text-xs font-bold flex items-center justify-center shadow-md">{step}</div>
              <div className="mt-4 p-4 rounded-2xl bg-olive-50 group-hover:bg-olive-100 transition-colors mb-5">
                <Icon className="w-7 h-7 text-olive-700" />
              </div>
              <h3 className="text-base font-semibold text-text mb-2">{title}</h3>
              <p className="text-sm text-text-muted leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          CATEGORIES — from DB (or fallback)
      ══════════════════════════════════════════════════════════════ */}
      <section className="bg-white border-y border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-xs uppercase tracking-widest text-gold font-semibold mb-2">What We Offer</p>
              <h2 className="text-2xl sm:text-3xl font-bold text-text">Shop by Category</h2>
            </div>
            <Link href="/categories" className="text-sm text-text-muted hover:text-text flex items-center gap-1 transition-colors">
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {categories.map(cat => (
              <Link key={cat.slug} href={`/categories/${cat.slug}`}
                className="flex flex-col items-center gap-2 p-4 rounded-2xl border border-border hover:border-olive-300 hover:bg-olive-50 hover:-translate-y-0.5 transition-all group">
                <span className="text-2xl">{cat.icon}</span>
                <span className="text-xs font-medium text-text text-center leading-tight group-hover:text-olive-700 transition-colors">{cat.name}</span>
                {cat.count > 0 && <span className="text-[10px] text-text-faint">{cat.count}</span>}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          FEATURED PRODUCTS — real DB data
      ══════════════════════════════════════════════════════════════ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="text-xs uppercase tracking-widest text-gold font-semibold mb-2">Hand-Picked</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-text">Featured Products</h2>
          </div>
          <Link href="/products" className="text-sm text-text-muted hover:text-text flex items-center gap-1 transition-colors">
            View all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {dbEmpty ? (
          /* Empty state — shown before seeding */
          <div className="bg-white border border-border rounded-2xl p-16 text-center">
            <ShoppingBag className="w-12 h-12 text-text-faint mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-text mb-2">No products yet</h3>
            <p className="text-text-muted text-sm mb-6">The marketplace is being set up. Products will appear here once vendors start listing.</p>
            <Link href="/register" className="inline-flex items-center gap-2 bg-olive-700 text-white font-semibold px-6 py-3 rounded-xl text-sm hover:bg-olive-800 transition-colors">
              <Store className="w-4 h-4" /> Become the first vendor
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featuredProducts.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </section>

      {/* ══════════════════════════════════════════════════════════════
          TRUST PILLARS
      ══════════════════════════════════════════════════════════════ */}
      <section className="bg-[#111108]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 sm:grid-cols-3 gap-8">
          {[
            { icon: Shield, title: "Verified Vendors",    desc: "Every seller is screened and approved by our admin team before listing products." },
            { icon: Zap,    title: "Atomic Reservations", desc: "Our system prevents double-bookings. The last item can only go to one buyer." },
            { icon: Star,   title: "Real Student Reviews",desc: "Ratings come from verified buyers on the same campus — no fake reviews." },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex flex-col items-start gap-4">
              <div className="p-3 rounded-xl border border-gold/20 bg-gold/5">
                <Icon className="w-5 h-5 text-gold" />
              </div>
              <div>
                <h3 className="text-white font-semibold text-sm mb-1.5">{title}</h3>
                <p className="text-white/40 text-sm leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          TOP VENDORS — real DB data
      ══════════════════════════════════════════════════════════════ */}
      {dbVendors.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-xs uppercase tracking-widest text-gold font-semibold mb-2">Student Sellers</p>
              <h2 className="text-2xl sm:text-3xl font-bold text-text">Top Vendors</h2>
            </div>
            <Link href="/vendors" className="text-sm text-text-muted hover:text-text flex items-center gap-1 transition-colors">
              All vendors <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {dbVendors.map(v => (
              <Link key={v.id} href={`/vendors/${v.slug}`}
                className="flex items-start gap-4 p-5 bg-surface border border-border rounded-2xl hover:border-olive-300 hover:shadow-sm hover:-translate-y-0.5 transition-all group">
                <div className="w-12 h-12 rounded-xl bg-olive-100 flex items-center justify-center text-xl font-black text-olive-700 shrink-0">
                  {v.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-text group-hover:text-olive-700 transition-colors">{v.name}</h3>
                  {v.description && <p className="text-xs text-text-muted mt-0.5 line-clamp-1">{v.description}</p>}
                  <div className="flex items-center gap-3 mt-2 text-xs text-text-faint">
                    <span>{v._count.products} products</span>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-text-faint group-hover:text-text shrink-0 mt-1 transition-colors" />
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ══════════════════════════════════════════════════════════════
          CTA BANNER
      ══════════════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden" style={{ background: "linear-gradient(135deg, #2a2a10 0%, #1a1a08 50%, #111108 100%)" }}>
        <div className="absolute inset-0 pointer-events-none opacity-5"
          style={{ backgroundImage: "radial-gradient(circle, #c8a84b 1px, transparent 1px)", backgroundSize: "30px 30px" }} />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <p className="text-xs uppercase tracking-widest text-gold/60 font-semibold mb-4">Ready to Sell?</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Start Your Campus Store Today</h2>
          <p className="font-serif italic text-white/50 text-lg mb-8 max-w-lg mx-auto">
            Join hundreds of student vendors already earning on CampusMart.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/register" className="inline-flex items-center gap-2 bg-gold text-[#111108] font-semibold px-7 py-3.5 rounded-xl text-sm hover:bg-gold-light transition-colors shadow-lg shadow-gold/20">
              <Store className="w-4 h-4" /> Apply as Vendor
            </Link>
            <Link href="/products" className="inline-flex items-center gap-2 border border-white/20 text-white/70 font-medium px-7 py-3.5 rounded-xl text-sm hover:bg-white/5 transition-colors">
              <ShoppingBag className="w-4 h-4" /> Browse Products
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
