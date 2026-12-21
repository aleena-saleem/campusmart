import Link from "next/link";
import { Mail, MapPin, ExternalLink, Globe, Link2 } from "lucide-react";

const cols = {
  Marketplace: [
    { label: "Browse Products", href: "/products"          },
    { label: "All Vendors",     href: "/vendors"           },
    { label: "Categories",      href: "/categories"        },
    { label: "New Arrivals",    href: "/products?sort=newest" },
  ],
  Account: [
    { label: "Sign In",   href: "/login"            },
    { label: "Register",  href: "/register"         },
    { label: "My Orders", href: "/account/orders"   },
    { label: "Wishlist",  href: "/account/wishlist" },
  ],
  Sellers: [
    { label: "Become a Vendor",  href: "/register"         },
    { label: "Vendor Dashboard", href: "/vendor/dashboard" },
    { label: "Manage Products",  href: "/vendor/products"  },
  ],
  Support: [
    { label: "Help Centre", href: "/help"          },
    { label: "Contact Us",  href: "/help/contact"  },
    { label: "FAQs",        href: "/help/faq"      },
    { label: "Privacy",     href: "/help/privacy"  },
  ],
};

const socials = [
  { icon: ExternalLink, href: "#", label: "GitHub"   },
  { icon: Link2,        href: "#", label: "Social"   },
  { icon: Globe,        href: "#", label: "Website"  },
];

export function Footer() {
  return (
    <footer className="bg-[#0d0d08] text-white/50 border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-10 mb-14">

          {/* Brand col — 2 spans */}
          <div className="lg:col-span-2">
            <Link href="/" className="inline-flex items-center gap-2.5 mb-5">
              <div className="w-8 h-8 rounded-lg bg-gold flex items-center justify-center shrink-0">
                <span className="text-[#111108] font-bold text-sm">CM</span>
              </div>
              <span className="text-white font-semibold text-[15px] tracking-wide">CampusMart</span>
            </Link>
            <p className="text-sm leading-relaxed text-white/40 mb-6 max-w-xs">
              The official campus marketplace. Discover unique products from student
              vendors across your university.
            </p>
            <div className="flex flex-col gap-2 text-xs text-white/30 mb-6">
              <span className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5" /> University Campus, Building A
              </span>
              <span className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5" /> support@campusmart.edu
              </span>
            </div>
            <div className="flex items-center gap-3">
              {socials.map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="p-2 rounded-lg border border-white/10 text-white/30 hover:text-white hover:border-white/30 transition-colors"
                >
                  <Icon className="w-3.5 h-3.5" />
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(cols).map(([heading, links]) => (
            <div key={heading}>
              <h3 className="text-white/80 text-xs font-semibold uppercase tracking-widest mb-4">
                {heading}
              </h3>
              <ul className="flex flex-col gap-2.5">
                {links.map(link => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-white/40 hover:text-white/80 transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-white/5 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/25">
          <p>© {new Date().getFullYear()} CampusMart. Built for the AWT course.</p>
          <div className="flex gap-5">
            <Link href="/help/terms"   className="hover:text-white/60 transition-colors">Terms of Use</Link>
            <Link href="/help/privacy" className="hover:text-white/60 transition-colors">Privacy Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
