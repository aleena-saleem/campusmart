"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Heart,
  LayoutDashboard,
  Package,
  PlusCircle,
  Settings,
  Shield,
  ShoppingCart,
  Store,
  User,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

const ICONS = {
  "bar-chart-3": BarChart3,
  heart: Heart,
  "layout-dashboard": LayoutDashboard,
  package: Package,
  "plus-circle": PlusCircle,
  settings: Settings,
  shield: Shield,
  "shopping-cart": ShoppingCart,
  store: Store,
  user: User,
} satisfies Record<string, LucideIcon>;

export type DashboardIconName = keyof typeof ICONS;

export interface DashboardNavItem {
  href: string;
  label: string;
  icon: DashboardIconName;
}

interface Props {
  title: string;
  items: DashboardNavItem[];
  headerIcon?: DashboardIconName;
}

export function DashboardSidebar({ title, items, headerIcon }: Props) {
  const pathname = usePathname();
  const HeaderIcon = headerIcon ? ICONS[headerIcon] : null;
  return (
    <div className="bg-surface border border-border rounded-2xl overflow-hidden">
      <div className="px-5 py-4 border-b border-border flex items-center gap-2">
        {HeaderIcon && <HeaderIcon className="w-4 h-4 text-olive-700" />}
        <p className="text-xs font-semibold text-text-muted uppercase tracking-widest">{title}</p>
      </div>
      <nav className="p-2">
        {items.map(({ href, label, icon }) => {
          const Icon = ICONS[icon];
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors",
                pathname === href || (href !== "/account" && href !== "/vendor/dashboard" && href !== "/admin" && pathname.startsWith(href))
                  ? "bg-olive-100 text-olive-800"
                  : "text-text-muted hover:text-text hover:bg-bg"
              )}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
