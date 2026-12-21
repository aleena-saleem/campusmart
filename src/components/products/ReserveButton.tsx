"use client";

import { useState, useEffect } from "react";
import { ShoppingBag, Loader2 } from "lucide-react";
import { reserveProductAction } from "@/lib/actions/products";

interface Props { productId: string; stock: number; isLoggedIn: boolean }

export function ReserveButton({ productId, stock: initialStock, isLoggedIn }: Props) {
  const [stock,   setStock]   = useState(initialStock);
  const [loading, setLoading] = useState(false);
  const [msg,     setMsg]     = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // CSR live stock polling
  useEffect(() => {
    if (stock === 0) return;
    const id = setInterval(async () => {
      const r = await fetch(`/api/products/${productId}/stock`);
      if (r.ok) {
        const d = await r.json() as { stock: number };
        setStock(d.stock);
      }
    }, 15000);
    return () => clearInterval(id);
  }, [productId, stock]);

  const handleReserve = async () => {
    if (!isLoggedIn) { window.location.href = "/login"; return; }
    setLoading(true);
    setMsg(null);
    const result = await reserveProductAction(productId, 1);
    setLoading(false);
    if (result.error) { setMsg(result.error); }
    else { setSuccess(true); setStock(s => s - 1); setMsg("Reserved successfully!"); }
  };

  if (success) return (
    <div className="flex-1 flex items-center gap-2 justify-center bg-emerald-50 border border-emerald-200 text-emerald-700 font-semibold px-6 py-3 rounded-xl text-sm">
      ✓ Reserved — check your orders
    </div>
  );

  return (
    <div className="flex flex-col gap-1 flex-1">
      <button
        onClick={handleReserve}
        disabled={stock === 0 || loading}
        className="flex items-center justify-center gap-2 bg-olive-700 text-white font-semibold px-6 py-3 rounded-xl text-sm hover:bg-olive-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShoppingBag className="w-4 h-4" />}
        {stock === 0 ? "Out of Stock" : "Reserve Now"}
      </button>
      {msg && <p className={`text-xs text-center ${success ? "text-emerald-600" : "text-red-600"}`}>{msg}</p>}
    </div>
  );
}
