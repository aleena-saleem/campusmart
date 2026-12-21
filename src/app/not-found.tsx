import Link from "next/link";
import { Search } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center">
      <p className="text-8xl font-black text-olive-100 select-none leading-none">404</p>
      <h1 className="text-2xl font-bold text-text mt-4">Page not found</h1>
      <p className="text-text-muted mt-2 max-w-sm text-sm">
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </p>
      <div className="flex gap-3 mt-8">
        <Link href="/" className="inline-flex items-center gap-2 bg-olive-700 text-white font-semibold px-5 py-2.5 rounded-xl hover:bg-olive-800 transition-colors text-sm">
          Go home
        </Link>
        <Link href="/products" className="inline-flex items-center gap-2 border border-border text-text font-medium px-5 py-2.5 rounded-xl hover:bg-olive-50 transition-colors text-sm">
          <Search className="w-4 h-4" /> Browse products
        </Link>
      </div>
    </div>
  );
}
