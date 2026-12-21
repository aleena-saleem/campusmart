"use client";

import { useEffect } from "react";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

// Wraps the root layout — must include <html> and <body>
export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    console.error("Global error:", error);
  }, [error]);

  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col items-center justify-center bg-white text-slate-900 font-sans p-8 text-center">
        <h1 className="text-3xl font-bold mb-3">CampusMart is unavailable</h1>
        <p className="text-slate-500 max-w-sm mb-6">
          A critical error occurred. Please refresh the page or contact support.
        </p>
        <button
          onClick={reset}
          className="bg-blue-600 text-white px-6 py-2 rounded-xl font-medium hover:bg-blue-700 transition-colors"
        >
          Reload
        </button>
      </body>
    </html>
  );
}
