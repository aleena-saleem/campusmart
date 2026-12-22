"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, X } from "lucide-react";
import { updateOrderStatusAction } from "@/lib/actions/admin";

type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PROCESSING"
  | "READY"
  | "COMPLETED"
  | "CANCELLED";

type NextStatus = "CONFIRMED" | "PROCESSING" | "READY" | "COMPLETED" | "CANCELLED";

interface OrderActionsProps {
  orderId: string;
  status: OrderStatus;
  align?: "start" | "end";
}

export function OrderActions({ orderId, status, align = "end" }: OrderActionsProps) {
  const router = useRouter();
  const [loadingStatus, setLoadingStatus] = useState<NextStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (status === "COMPLETED" || status === "CANCELLED") {
    return null;
  }

  const update = async (next: NextStatus) => {
    setLoadingStatus(next);
    setError(null);
    const result = await updateOrderStatusAction(orderId, next);
    setLoadingStatus(null);

    if (result.error) {
      setError(result.error);
      return;
    }

    router.refresh();
  };

  const disabled = loadingStatus !== null;

  return (
    <div className={`flex flex-col gap-1 ${align === "start" ? "items-start" : "items-end"}`}>
      <div className="flex items-center gap-2 flex-wrap">
        {status === "PENDING" && (
          <>
            <button
              type="button"
              onClick={() => update("CONFIRMED")}
              disabled={disabled}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-50"
            >
              {loadingStatus === "CONFIRMED" ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <Check className="w-3 h-3" />
              )}
              Accept
            </button>
            <button
              type="button"
              onClick={() => update("CANCELLED")}
              disabled={disabled}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold border border-red-200 text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors disabled:opacity-50"
            >
              {loadingStatus === "CANCELLED" ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <X className="w-3 h-3" />
              )}
              Reject
            </button>
          </>
        )}

        {status === "CONFIRMED" && (
          <>
            <button
              type="button"
              onClick={() => update("PROCESSING")}
              disabled={disabled}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold bg-olive-700 text-white rounded-lg hover:bg-olive-800 transition-colors disabled:opacity-50"
            >
              {loadingStatus === "PROCESSING" && (
                <Loader2 className="w-3 h-3 animate-spin" />
              )}
              Process
            </button>
            <button
              type="button"
              onClick={() => update("CANCELLED")}
              disabled={disabled}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold border border-red-200 text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors disabled:opacity-50"
            >
              {loadingStatus === "CANCELLED" && (
                <Loader2 className="w-3 h-3 animate-spin" />
              )}
              Cancel
            </button>
          </>
        )}

        {status === "PROCESSING" && (
          <button
            type="button"
            onClick={() => update("READY")}
            disabled={disabled}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold bg-olive-700 text-white rounded-lg hover:bg-olive-800 transition-colors disabled:opacity-50"
          >
            {loadingStatus === "READY" && (
              <Loader2 className="w-3 h-3 animate-spin" />
            )}
            Mark Ready
          </button>
        )}

        {status === "READY" && (
          <button
            type="button"
            onClick={() => update("COMPLETED")}
            disabled={disabled}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-50"
          >
            {loadingStatus === "COMPLETED" ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <Check className="w-3 h-3" />
            )}
            Complete
          </button>
        )}
      </div>

      {error && <p className="text-[11px] text-red-600">{error}</p>}
    </div>
  );
}
