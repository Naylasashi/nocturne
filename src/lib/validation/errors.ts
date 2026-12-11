import type { ZodError } from "zod";
import type { ActionResult, FieldErrors } from "@/types/actions";

export function invalid<T = undefined>(error: ZodError): ActionResult<T> {
  const fieldErrors: FieldErrors = {};

  for (const issue of error.issues) {
    const key = issue.path.length > 0 ? issue.path.join(".") : "form";
    if (!fieldErrors[key]) fieldErrors[key] = issue.message;
  }

  return {
    ok: false,
    error: error.issues[0]?.message ?? "Periksa kembali isian formulir, lalu coba lagi.",
    fieldErrors,
  };
}

export function failure<T = undefined>(error: string): ActionResult<T> {
  return { ok: false, error };
}

export function success<T = undefined>(
  message: string,
  data?: T,
): ActionResult<T> {
  return { ok: true, message, data };
}

export function databaseErrorMessage(error: unknown) {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "23505"
  ) {
    return "Data itu sudah ada.";
  }

  console.error("Database operation failed", error);
  return "Terjadi kesalahan saat menyimpan. Silakan coba lagi.";
}
