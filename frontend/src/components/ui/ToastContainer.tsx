"use client";

import React from "react";
import { useToast, dismissToast } from "@/lib/toastStore";
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from "lucide-react";

export function ToastContainer() {
  const { toasts } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none"
    >
      {toasts.map((toast) => {
        const isSuccess = toast.type === "success" || !toast.type;
        const isWarning = toast.type === "warning";
        const isError = toast.type === "error";

        return (
          <div
            key={toast.id}
            role="alert"
            className="pointer-events-auto flex items-start gap-3 p-3.5 rounded-xl bg-white/95 backdrop-blur-md border border-[#E7E5DF] shadow-paper-deep transition-all text-left"
          >
            <div className="flex-shrink-0 mt-0.5">
              {isSuccess && <CheckCircle2 className="w-4 h-4 text-[#15803D]" />}
              {isWarning && <AlertTriangle className="w-4 h-4 text-[#B45309]" />}
              {isError && <AlertCircle className="w-4 h-4 text-[#B91C1C]" />}
              {toast.type === "info" && <Info className="w-4 h-4 text-[#1D4ED8]" />}
            </div>

            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold text-[#1C1917]">{toast.title}</div>
              {toast.message && (
                <div className="text-[11px] text-[#57534E] mt-0.5 leading-relaxed">
                  {toast.message}
                </div>
              )}
            </div>

            <button
              onClick={() => dismissToast(toast.id)}
              className="flex-shrink-0 text-[#78716C] hover:text-[#1C1917] p-0.5 rounded transition-colors"
              aria-label="Close notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
