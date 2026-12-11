"use client";

import { useEffect } from "react";
import { AlertTriangle, Loader2 } from "lucide-react";
import { buttonClass } from "@/lib/styles";
import { cn } from "@/lib/utils";

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Hapus",
  pending = false,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  pending?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!open) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !pending) onClose();
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, pending, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center px-4">
      <button
        type="button"
        className="absolute inset-0 cursor-default bg-night/75 backdrop-blur-[3px]"
        aria-label="Tutup dialog konfirmasi"
        onClick={() => {
          if (!pending) onClose();
        }}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        className="animate-fade-up relative w-full max-w-md rounded-[1.75rem] border border-hairline bg-panel p-6 shadow-lift sm:p-7"
      >
        <div className="flex h-11 w-11 items-center justify-center rounded-full border border-danger/25 bg-danger/10 text-danger">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <h2
          id="confirm-title"
          className="mt-5 font-display text-3xl font-medium text-ink"
        >
          {title}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-secondary">
          {description}
        </p>
        <div className="mt-7 flex justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            disabled={pending}
            className={buttonClass("secondary", "md")}
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={pending}
            className={buttonClass("danger", "md")}
          >
            {pending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <span className={cn("h-1.5 w-1.5 rounded-full bg-current")} />
            )}
            {pending ? "Menghapus…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
