"use client";

import { useState, useActionState } from "react";
import { Star } from "lucide-react";
import { submitReviewAction } from "@/lib/actions/products";
import type { ActionResult } from "@/lib/actions/auth";

const initial: ActionResult = {};

export function ReviewForm({ productId }: { productId: string }) {
  const [state, formAction, pending] = useActionState(submitReviewAction, initial);
  const [rating, setRating] = useState(5);

  return (
    <div className="bg-surface border border-border rounded-2xl p-5">
      <h3 className="text-sm font-semibold text-text mb-4">Write a Review</h3>
      {state.success ? (
        <p className="text-sm text-emerald-600 font-medium">✓ Review submitted!</p>
      ) : (
        <form action={formAction} className="flex flex-col gap-4">
          <input type="hidden" name="productId" value={productId} />
          <input type="hidden" name="rating" value={rating} />
          <div>
            <label className="text-xs text-text-muted mb-1 block">Rating</label>
            <div className="flex gap-1">
              {[1,2,3,4,5].map(n => (
                <button key={n} type="button" onClick={() => setRating(n)} aria-label={`${n} stars`}>
                  <Star className={`w-6 h-6 transition-colors ${n <= rating ? "fill-gold text-gold" : "text-border fill-border"}`} />
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs text-text-muted mb-1 block">Comment (optional)</label>
            <textarea
              name="body"
              rows={3}
              placeholder="Share your experience…"
              className="w-full px-3 py-2 text-sm border border-border rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-gold bg-bg"
            />
          </div>
          {state.error && <p className="text-xs text-red-600">{state.error}</p>}
          <button type="submit" disabled={pending}
            className="bg-olive-700 text-white text-sm font-semibold px-4 py-2 rounded-xl hover:bg-olive-800 transition-colors disabled:opacity-50">
            {pending ? "Submitting…" : "Submit Review"}
          </button>
        </form>
      )}
    </div>
  );
}
