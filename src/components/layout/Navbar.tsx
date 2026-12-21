"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { Menu, X, ShoppingBag, Heart, ChevronDown, User, LogOut, LayoutDashboard, Store, Shield } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSession } from "@/hooks/useSession";

const navLinks = [
  { label: "Products",   href: "/products"   },
  { label: "Vendors",    href: "/vendors"     },
  { label: "Categories", href: "/categories"  },
  { label: "Help",       href: "/help"        },
];

export function Navbar() {
  const pathname   = usePathname();
  const [open, setOpen]       = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const userRef = useRef<HTMLDivElement>(null);
  const { session } = useSession();

  /* close user menu on outside click */
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (userRef.current && !userRef.current.contains(e.target as Node)) {
        setUserOpen(false);
      }
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  /* shadow on scroll */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* close mobile nav on route change */
  useEffect(() => { setOpen(false); }, [pathname]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 bg-[#111108] transition-shadow",
        scrolled && "shadow-[0_2px_24px_rgba(0,0,0,0.5)]"
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center h-[68px] gap-8">

          {/* ── Logo ─────────────────────────────────────────── */}
          <Link href="/" className="shrink-0 flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-gold flex items-center justify-center shrink-0">
              <span className="text-[#111108] font-bold text-sm leading-none">CM</span>
            </div>
            <span className="text-white font-semibold text-[15px] tracking-wide group-hover:text-gold transition-colors">
              CampusMart
            </span>
          </Link>

          {/* ── Desktop nav ──────────────────────────────────── */}
          <nav className="hidden md:flex items-center gap-1 flex-1">
            {navLinks.map(({ label, href }) => (
              <Link
                key={href}
                href={href}
                className={cn(
                  "px-3.5 py-2 rounded-md text-[13px] font-medium tracking-wide transition-colors",
                  isActive(href)
                    ? "text-gold"
                    : "text-white/60 hover:text-white"
                )}
              >
                {label}
              </Link>
            ))}
          </nav>

          {/* ── Right actions ────────────────────────────────── */}
          <div className="flex items-center gap-1 ml-auto">

            {session ? (
              <>
                {/* Wishlist */}
                <Link
                  href="/account/wishlist"
                  aria-label="Wishlist"
                  className="p-2 text-white/60 hover:text-white transition-colors rounded-md"
                >
                  <Heart className="w-[18px] h-[18px]" />
                </Link>
                {/* Orders */}
                <Link
                  href="/account/orders"
                  aria-label="Orders"
                  className="p-2 text-white/60 hover:text-white transition-colors rounded-md"
                >
                  <ShoppingBag className="w-[18px] h-[18px]" />
                </Link>

                {/* User dropdown */}
                <div className="relative" ref={userRef}>
                  <button
                    onClick={() => setUserOpen(v => !v)}
                    className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg border border-white/15 text-white/80 hover:text-white hover:border-white/30 transition-colors text-[13px]"
                  >
                    <User className="w-4 h-4" />
                    <span className="max-w-[100px] truncate">{session.firstName}</span>
                    <ChevronDown className={cn("w-3 h-3 transition-transform", userOpen && "rotate-180")} />
                  </button>

                  {userOpen && (
                    <div className="absolute right-0 mt-2 w-52 bg-[#1a1a10] border border-white/10 rounded-xl shadow-2xl py-1.5 overflow-hidden">
                      <div className="px-4 py-2.5 border-b border-white/10">
                        <p className="text-white text-sm font-medium">{session.firstName} {session.lastName}</p>
                        <p className="text-white/40 text-xs mt-0.5">{session.email}</p>
                      </div>
                      <Link href="/account" onClick={() => setUserOpen(false)} className="flex items-center gap-2.5 px-4 py-2 text-sm text-white/70 hover:text-white hover:bg-white/5 transition-colors">
                        <LayoutDashboard className="w-4 h-4" /> My Account
                      </Link>
                      {session.role === "VENDOR" && (
                        <Link href="/vendor/dashboard" onClick={() => setUserOpen(false)} className="flex items-center gap-2.5 px-4 py-2 text-sm text-white/70 hover:text-white hover:bg-white/5 transition-colors">
                          <Store className="w-4 h-4" /> Vendor Dashboard
                        </Link>
                      )}
                      {session.role === "ADMIN" && (
                        <Link href="/admin" onClick={() => setUserOpen(false)} className="flex items-center gap-2.5 px-4 py-2 text-sm text-white/70 hover:text-white hover:bg-white/5 transition-colors">
                          <Shield className="w-4 h-4" /> Admin Panel
                        </Link>
                      )}
                      <div className="border-t border-white/10 mt-1 pt-1">
                        <form action="/api/auth/logout" method="POST">
                          <button type="submit" className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-red-400 hover:bg-white/5 transition-colors">
                            <LogOut className="w-4 h-4" /> Sign out
                          </button>
                        </form>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <Link
                  href="/login"
                  className="px-4 py-1.5 text-[13px] font-medium text-white/70 hover:text-white transition-colors rounded-md"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="px-4 py-1.5 text-[13px] font-semibold bg-gold text-[#111108] rounded-lg hover:bg-gold-light transition-colors"
                >
                  Register
                </Link>
              </div>
            )}

            {/* Mobile burger */}
            <button
              onClick={() => setOpen(v => !v)}
              aria-label={open ? "Close menu" : "Open menu"}
              className="md:hidden p-2 text-white/60 hover:text-white transition-colors"
            >
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* ── Mobile drawer ────────────────────────────────────── */}
      {open && (
        <div className="md:hidden border-t border-white/10 bg-[#111108]">
          <nav className="px-4 py-4 flex flex-col gap-1">
            {navLinks.map(({ label, href }) => (
              <Link
                key={href}
                href={href}
                className={cn(
                  "px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                  isActive(href) ? "text-gold bg-white/5" : "text-white/70 hover:text-white hover:bg-white/5"
                )}
              >
                {label}
              </Link>
            ))}
            <div className="border-t border-white/10 mt-3 pt-3 flex flex-col gap-2">
              {session ? (
                <>
                  <Link href="/account" className="px-3 py-2.5 rounded-lg text-sm text-white/70 hover:bg-white/5">My Account</Link>
                  <form action="/api/auth/logout" method="POST">
                    <button type="submit" className="w-full text-left px-3 py-2.5 rounded-lg text-sm text-red-400 hover:bg-white/5">Sign out</button>
                  </form>
                </>
              ) : (
                <>
                  <Link href="/login" className="px-3 py-2.5 rounded-lg text-sm text-white/70 hover:text-white hover:bg-white/5">Login</Link>
                  <Link href="/register" className="px-3 py-2.5 rounded-lg text-sm font-semibold bg-gold text-[#111108] text-center">Register</Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
