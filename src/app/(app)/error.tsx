"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { buttonClass } from "@/lib/styles";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("NOCTURNE page error", error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="w-full max-w-lg rounded-[1.75rem] border border-steel/20 bg-panel p-7 text-center shadow-soft sm:p-9">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-danger/25 bg-danger/10 text-danger">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h1 className="mt-5 font-display text-3xl text-ink">
          Jalan itu tiba-tiba sunyi.
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-secondary/55">
          Ada sesuatu yang mengganggu halaman ini. Data yang sudah tersimpan tetap aman.
          Coba lagi, atau kembali ke beranda.
        </p>
        <div className="mt-6 flex flex-col items-center justify-center gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={reset}
            className={buttonClass("primary", "md")}
          >
            <RefreshCw className="h-4 w-4" />
            Coba lagi
          </button>
          <a
            href="/dashboard"
            className={buttonClass("secondary", "md")}
          >
            Kembali ke beranda
          </a>
        </div>
      </div>
    </div>
  );
}
