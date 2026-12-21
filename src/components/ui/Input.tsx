import { cn } from "@/lib/utils";
import { type InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?:  string;
}

export function Input({ label, error, hint, className, id, ...props }: InputProps) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-text">
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={cn(
          "px-3.5 py-2.5 text-sm bg-white border border-border rounded-xl transition",
          "placeholder:text-text-faint text-text",
          "focus:outline-none focus:ring-2 focus:ring-gold focus:border-transparent",
          error && "border-red-400 focus:ring-red-400",
          className
        )}
        {...props}
      />
      {hint  && !error && <p className="text-xs text-text-muted">{hint}</p>}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
