import type { Metadata } from "next";
import { DashboardSidebar, type DashboardNavItem } from "@/components/layout/DashboardSidebar";

export const metadata: Metadata = { title: { default: "Vendor Dashboard", template: "%s | Vendor" } };
export const dynamic = "force-dynamic";

const nav: DashboardNavItem[] = [
  { href: "/vendor/dashboard",    label: "Dashboard",   icon: "layout-dashboard" },
  { href: "/vendor/products",     label: "Products",    icon: "package"          },
  { href: "/vendor/products/new", label: "Add Product", icon: "plus-circle"      },
  { href: "/vendor/orders",       label: "Orders",      icon: "shopping-cart"    },
];

export default function VendorLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col lg:flex-row gap-8">
        <aside className="w-full lg:w-56 shrink-0">
          <DashboardSidebar title="Vendor Panel" items={nav} headerIcon="store" />
        </aside>
        <main className="flex-1 min-w-0">{children}</main>
      </div>
    </div>
  );
}
