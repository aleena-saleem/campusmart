import { cn } from "@/lib/utils";

type As = "div" | "article" | "section";

export function Card({ children, className, as: Tag = "div" }: { children: React.ReactNode; className?: string; as?: As }) {
  return <Tag className={cn("bg-surface border border-border rounded-2xl shadow-sm", className)}>{children}</Tag>;
}

export function CardHeader({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("px-6 py-4 border-b border-border", className)}>{children}</div>;
}

export function CardBody({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("px-6 py-5", className)}>{children}</div>;
}

export function CardFooter({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("px-6 py-4 border-t border-border", className)}>{children}</div>;
}
