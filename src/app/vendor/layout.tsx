import type { Metadata } from "next";
import { LayoutDashboard, Package, ShoppingCart, PlusCircle, Store } from "lucide-react";
import { DashboardSidebar } from "@/components/layout/DashboardSidebar";

export const metadata: Metadata = { title: { default: "Vendor Dashboard", template: "%s | Vendor" } };
export const dynamic = "force-dynamic";

const nav = [
  { href: "/vendor/dashboard",    label: "Dashboard",  icon: LayoutDashboard },
  { href: "/vendor/products",     label: "Products",   icon: Package         },
  { href: "/vendor/products/new", label: "Add Product",icon: PlusCircle      },
  { href: "/vendor/orders",       label: "Orders",     icon: ShoppingCart    },
];

export default function VendorLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col lg:flex-row gap-8">
        <aside className="w-full lg:w-56 shrink-0">
          <DashboardSidebar title="Vendor Panel" items={nav} headerIcon={Store} />
        </aside>
        <main className="flex-1 min-w-0">{children}</main>
      </div>
    </div>
  );
}
