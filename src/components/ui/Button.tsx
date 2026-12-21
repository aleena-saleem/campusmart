import { cn } from "@/lib/utils";
import { type ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "outline" | "ghost" | "danger" | "gold";
type Size    = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
}

const variants: Record<Variant, string> = {
  primary:   "bg-olive-700 text-white hover:bg-olive-800 focus-visible:ring-olive-500",
  gold:      "bg-gold text-[#111108] hover:bg-gold-light focus-visible:ring-gold",
  secondary: "bg-olive-50 text-text hover:bg-olive-100 focus-visible:ring-olive-400",
  outline:   "border border-border-dark text-text hover:bg-olive-50 focus-visible:ring-olive-400",
  ghost:     "text-text hover:bg-olive-50 focus-visible:ring-olive-400",
  danger:    "bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-500",
};

const sizes: Record<Size, string> = {
  sm: "px-3 py-1.5 text-xs  rounded-lg  gap-1.5",
  md: "px-4 py-2   text-sm  rounded-xl  gap-2",
  lg: "px-6 py-3   text-sm  rounded-xl  gap-2",
};

export function Button({
  variant = "primary",
  size    = "md",
  loading = false,
  className,
  children,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled || loading}
      className={cn(
        "inline-flex items-center justify-center font-semibold transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
        "disabled:opacity-50 disabled:cursor-not-allowed",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {loading && (
        <svg className="w-4 h-4 animate-spin shrink-0" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
        </svg>
      )}
      {children}
    </button>
  );
}
