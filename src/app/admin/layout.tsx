import type { Metadata } from "next";
import { LayoutDashboard, Store, BarChart3, Shield } from "lucide-react";
import { DashboardSidebar } from "@/components/layout/DashboardSidebar";

export const metadata: Metadata = { title: { default: "Admin Panel", template: "%s | Admin" } };
export const dynamic = "force-dynamic";

const nav = [
  { href: "/admin",         label: "Overview", icon: LayoutDashboard },
  { href: "/admin/vendors", label: "Vendors",  icon: Store           },
  { href: "/admin/reports", label: "Reports",  icon: BarChart3       },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col lg:flex-row gap-8">
        <aside className="w-full lg:w-56 shrink-0">
          <DashboardSidebar title="Admin Panel" items={nav} headerIcon={Shield} />
        </aside>
        <main className="flex-1 min-w-0">{children}</main>
      </div>
    </div>
  );
}
