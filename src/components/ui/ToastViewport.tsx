"use client";

import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { useCineVerseStore } from "@/store/useCineVerseStore";

export function ToastViewport() {
  const toasts = useCineVerseStore((s) => s.toasts);
  const dismiss = useCineVerseStore((s) => s.dismissToast);
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
      role="status"
      aria-live="polite"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className="pointer-events-auto flex items-center gap-3 rounded-md border border-white/15 bg-[#1C1C1C]/95 px-4 py-3 text-sm text-white shadow-2xl backdrop-blur-md"
        >
          {t.variant === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          ) : t.variant === "error" ? (
            <AlertCircle className="h-4 w-4 shrink-0 text-[#E50914]" />
          ) : (
            <Info className="h-4 w-4 shrink-0 text-sky-400" />
          )}
          <span className="flex-1 leading-snug">{t.message}</span>
          <button
            type="button"
            onClick={() => dismiss(t.id)}
            className="text-white/50 hover:text-white transition"
            aria-label="Dismiss notification"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
