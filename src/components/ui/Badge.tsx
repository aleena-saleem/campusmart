import { cn } from "@/lib/utils";

type Variant = "default" | "success" | "warning" | "danger" | "outline" | "gold";

interface BadgeProps { children: React.ReactNode; variant?: Variant; className?: string; }

const v: Record<Variant, string> = {
  default: "bg-olive-100 text-olive-700",
  success: "bg-emerald-100 text-emerald-700",
  warning: "bg-amber-100  text-amber-700",
  danger:  "bg-red-100    text-red-700",
  outline: "border border-border text-text-muted bg-transparent",
  gold:    "bg-gold/15 text-gold-dark",
};

export function Badge({ children, variant = "default", className }: BadgeProps) {
  return (
    <span className={cn("inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium", v[variant], className)}>
      {children}
    </span>
  );
}
