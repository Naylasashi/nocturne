"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Info, XCircle } from "lucide-react";
import type { ToastDetail, ToastTone } from "@/lib/client";
import { cn } from "@/lib/utils";

interface ToastItem extends ToastDetail {
  id: string;
  tone: ToastTone;
}

export function ToastHost() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    function onToast(event: Event) {
      const detail = (event as CustomEvent<ToastDetail>).detail;
      if (!detail?.message) return;

      const id = crypto.randomUUID();
      const toast: ToastItem = {
        id,
        message: detail.message,
        tone: detail.tone ?? "success",
      };

      setToasts((current) => [...current.slice(-2), toast]);
      window.setTimeout(() => {
        setToasts((current) => current.filter((item) => item.id !== id));
      }, 4200);
    }

    window.addEventListener("nocturne:toast", onToast);
    return () => window.removeEventListener("nocturne:toast", onToast);
  }, []);

  return (
    <div className="pointer-events-none fixed inset-x-4 bottom-5 z-[90] flex flex-col items-center gap-2 sm:left-auto sm:right-6 sm:items-end">
      {toasts.map((toast) => {
        const Icon =
          toast.tone === "error"
            ? XCircle
            : toast.tone === "info"
              ? Info
              : CheckCircle2;

        return (
          <div
            key={toast.id}
            role="status"
            className={cn(
              "animate-fade-up pointer-events-auto flex max-w-sm items-start gap-3 rounded-2xl border px-4 py-3 text-sm shadow-lift backdrop-blur-md",
              toast.tone === "error"
                ? "border-danger/30 bg-[#332724] text-[#d7a49d]"
                : toast.tone === "info"
                  ? "border-steel/30 bg-night-soft text-ivory"
                  : "border-sage/30 bg-forest text-ivory",
            )}
          >
            <Icon className="mt-0.5 h-4 w-4 shrink-0" />
            <span className="leading-relaxed">{toast.message}</span>
          </div>
        );
      })}
    </div>
  );
}
