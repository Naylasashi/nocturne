"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import {
  FileText,
  ImagePlus,
  Loader2,
  RefreshCw,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { notify } from "@/lib/client";
import { labelClass } from "@/lib/styles";
import { cn } from "@/lib/utils";
import type { UploadResponse } from "@/types/actions";

interface MediaUploadProps {
  name: string;
  kind: "cover" | "itinerary" | "receipt" | "gallery" | "avatar";
  initialUrl?: string | null;
  label?: string;
  hint?: string;
  className?: string;
  aspect?: "wide" | "square" | "auto";
}

export function MediaUpload({
  name,
  kind,
  initialUrl,
  label = "Gambar",
  hint = "JPG, PNG, WebP, atau AVIF · maks 4 MB",
  className,
  aspect = "wide",
}: MediaUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState(initialUrl ?? "");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isReceipt = kind === "receipt";
  const isPdf = url.toLowerCase().includes(".pdf");

  async function onFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setError(null);
    setUploading(true);

    try {
      const body = new FormData();
      body.append("file", file);
      body.append("kind", kind);

      const response = await fetch("/api/upload", {
        method: "POST",
        body,
      });
      const json = (await response.json()) as UploadResponse;

      if (!response.ok || !json.ok || !json.url) {
        const message = json.error || "Berkas ini tidak dapat diunggah.";
        setError(message);
        notify(message, "error");
        return;
      }

      setUrl(json.url);
      notify("Berkas berhasil diunggah.", "success");
    } catch {
      const message =
        "Unggahan tidak dapat diselesaikan. Periksa koneksimu.";
      setError(message);
      notify(message, "error");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className={className}>
      <span className={labelClass}>{label}</span>
      <input type="hidden" name={name} value={url} />

      <div
        className={cn(
          "group relative overflow-hidden rounded-2xl border border-dashed border-steel/35 bg-panel/30",
          aspect === "wide" && "aspect-[16/9]",
          aspect === "square" && "aspect-square",
          aspect === "auto" && "min-h-28",
        )}
      >
        {url && !isPdf ? (
          <>
            <Image
              src={url}
              alt="Pratinjau unggahan"
              fill
              sizes="(max-width: 768px) 100vw, 600px"
              className="object-cover"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-night/50 via-night/5 to-transparent"
            />
          </>
        ) : url && isPdf ? (
          <div className="flex h-full min-h-28 flex-col items-center justify-center gap-2 text-secondary">
            <FileText className="h-8 w-8 text-steel" />
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              className="text-xs underline decoration-steel/40 underline-offset-4 transition hover:text-ink"
            >
              Buka bukti pembayaran
            </a>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex h-full min-h-28 w-full flex-col items-center justify-center gap-2 px-5 text-center transition hover:bg-panel/50 focus-visible:bg-panel/60 focus-visible:outline-none"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full border border-steel/25 bg-panel text-steel transition group-hover:scale-105">
              <ImagePlus className="h-5 w-5" />
            </span>
            <span className="text-xs font-medium text-secondary">
              {isReceipt ? "Unggah bukti pembayaran" : "Unggah gambar"}
            </span>
            <span className="text-[10px] uppercase tracking-[0.16em] text-muted">
              Disimpan di Vercel Blob
            </span>
          </button>
        )}

        {uploading ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-night/70 text-ivory backdrop-blur-[2px]">
            <Loader2 className="h-6 w-6 animate-spin" />
            <span className="text-[10px] uppercase tracking-[0.2em]">
              Mengunggah
            </span>
          </div>
        ) : null}

        {url && !uploading ? (
          <div className="absolute right-2.5 top-2.5 flex gap-1.5">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-steel/25 bg-night/70 text-ivory backdrop-blur-sm transition hover:border-steel/60 hover:bg-night focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-steel/60"
              aria-label="Ganti berkas"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setUrl("")}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-danger/30 bg-danger/80 text-ink backdrop-blur-sm transition hover:bg-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger/60"
              aria-label="Hapus berkas"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : null}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={
          isReceipt
            ? "image/jpeg,image/png,image/webp,image/avif,application/pdf"
            : "image/jpeg,image/png,image/webp,image/avif"
        }
        onChange={onFileChange}
        className="hidden"
      />

      <div className="mt-2 flex items-center justify-between gap-3">
        <p className="text-[11px] leading-relaxed text-muted">{hint}</p>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="inline-flex items-center gap-1.5 rounded-full text-[11px] font-medium text-steel transition hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-steel/50 disabled:opacity-50"
        >
          <UploadCloud className="h-3.5 w-3.5" />
          Telusuri
        </button>
      </div>
      {error ? (
        <p className="mt-1.5 text-xs font-medium text-danger">{error}</p>
      ) : null}
    </div>
  );
}
