import "server-only";
import { del, put } from "@vercel/blob";
import {
  ALLOWED_IMAGE_TYPES,
  ALLOWED_RECEIPT_TYPES,
  MAX_UPLOAD_BYTES,
} from "@/lib/constants";
import { sanitizeFilename } from "@/lib/utils";

export type UploadKind = "cover" | "itinerary" | "receipt" | "gallery" | "avatar";

const FOLDERS: Record<UploadKind, string> = {
  cover: "trip-covers",
  itinerary: "itinerary",
  receipt: "receipts",
  gallery: "gallery",
  avatar: "avatars",
};

export const UPLOAD_KINDS = Object.keys(FOLDERS) as UploadKind[];

export function isUploadKind(value: string): value is UploadKind {
  return UPLOAD_KINDS.includes(value as UploadKind);
}

export function getAllowedTypes(kind: UploadKind): readonly string[] {
  return kind === "receipt" ? ALLOWED_RECEIPT_TYPES : ALLOWED_IMAGE_TYPES;
}

export function isAllowedMediaUrl(url: string) {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") return false;

    return (
      parsed.hostname.endsWith(".public.blob.vercel-storage.com") ||
      parsed.hostname === "images.unsplash.com"
    );
  } catch {
    return false;
  }
}

export function getBlobToken() {
  return process.env.BLOB_READ_WRITE_TOKEN;
}

/**
 * Vercel Blob accepts either a static read/write token or the OIDC credentials
 * that a connected store injects into the project. Local development gets the
 * OIDC credentials after `vercel env pull`.
 */
export function isBlobConfigured() {
  return Boolean(
    getBlobToken() ||
      process.env.BLOB_STORE_ID ||
      process.env.VERCEL_OIDC_TOKEN,
  );
}

export async function uploadBlob(
  file: File,
  kind: UploadKind,
  userId: string,
): Promise<{ url: string }> {
  const token = getBlobToken();

  if (!isBlobConfigured()) {
    throw new Error(
      "Penyimpanan Vercel Blob belum dikonfigurasi. Hubungkan Blob store ke proyek Vercel, tambahkan BLOB_READ_WRITE_TOKEN, atau jalankan `vercel env pull` secara lokal.",
    );
  }

  if (!file || file.size === 0) {
    throw new Error("Berkas yang dipilih kosong.");
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("Berkas melebihi batas 4 MB.");
  }

  const allowed = getAllowedTypes(kind);
  if (!allowed.includes(file.type)) {
    throw new Error(
      kind === "receipt"
        ? "Bukti pembayaran harus berupa JPG, PNG, WebP, AVIF, atau PDF."
        : "Gambar harus berupa JPG, PNG, WebP, atau AVIF.",
    );
  }

  const extension = file.name.includes(".")
    ? sanitizeFilename(file.name)
    : `${sanitizeFilename(file.type.split("/")[1] || "file")}`;

  const pathname = `nocturne/${userId}/${FOLDERS[kind]}/${crypto.randomUUID()}-${extension}`;

  const blob = await put(pathname, file, {
    access: "public",
    ...(token ? { token } : {}),
    contentType: file.type,
    addRandomSuffix: false,
  });

  return { url: blob.url };
}

export async function deleteBlob(url: string | null | undefined) {
  if (!url) return;

  const token = getBlobToken();
  if (!token && !isBlobConfigured()) return;

  try {
    const parsed = new URL(url);
    if (!parsed.hostname.endsWith(".public.blob.vercel-storage.com")) return;
    await del(url, token ? { token } : undefined);
  } catch (error) {
    // Blob deletion is best-effort. Database records are the source of truth,
    // and an orphaned file must never block a user's delete action.
    console.error("Unable to delete blob", error);
  }
}
