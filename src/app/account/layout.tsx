import type { Metadata } from "next";
import { DashboardSidebar, type DashboardNavItem } from "@/components/layout/DashboardSidebar";

export const metadata: Metadata = { title: { default: "My Account", template: "%s | My Account" } };
export const dynamic = "force-dynamic";

const nav: DashboardNavItem[] = [
  { href: "/account",          label: "Profile",   icon: "user"     },
  { href: "/account/orders",   label: "My Orders", icon: "package"  },
  { href: "/account/wishlist", label: "Wishlist",  icon: "heart"    },
  { href: "/account/settings", label: "Settings",  icon: "settings" },
];

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col lg:flex-row gap-8">
        <aside className="w-full lg:w-56 shrink-0">
          <DashboardSidebar title="My Account" items={nav} headerIcon="user" />
        </aside>
        <main className="flex-1 min-w-0">{children}</main>
      </div>
    </div>
  );
}
