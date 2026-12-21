"use client";

import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center">
      <div className="p-4 bg-red-50 rounded-full mb-4">
        <AlertTriangle className="w-8 h-8 text-red-500" />
      </div>
      <h2 className="text-xl font-bold text-text">Something went wrong</h2>
      <p className="text-text-muted mt-2 max-w-sm text-sm">An unexpected error occurred. Please try again.</p>
      {error.digest && <p className="mt-2 text-xs text-text-faint font-mono">ID: {error.digest}</p>}
      <button onClick={reset} className="mt-6 bg-olive-700 text-white font-semibold px-5 py-2.5 rounded-xl hover:bg-olive-800 transition-colors text-sm">
        Try again
      </button>
    </div>
  );
}
