"use server";

import { revalidatePath } from "next/cache";
import { getSql } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import {
  clearSessionCookie,
  createSessionToken,
  setSessionCookie,
} from "@/lib/auth/session";
import { loginSchema, registerSchema } from "@/lib/validation/schemas";
import {
  databaseErrorMessage,
  failure,
  invalid,
  success,
} from "@/lib/validation/errors";
import type { ActionResult } from "@/types/actions";

interface AuthUserRow {
  id: string;
  email: string;
  password_hash: string;
}

export async function registerAction(input: unknown): Promise<ActionResult> {
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);

  const { name, email, password } = parsed.data;

  try {
    const sql = getSql();
    const existing = (await sql`
      SELECT id FROM users WHERE lower(email) = lower(${email}) LIMIT 1
    `) as unknown as Array<{ id: string }>;

    if (existing[0]) {
      return failure("Email itu sudah terdaftar. Coba masuk saja.");
    }

    const passwordHash = await hashPassword(password);
    const rows = (await sql`
      INSERT INTO users (name, email, password_hash)
      VALUES (${name}, ${email}, ${passwordHash})
      RETURNING id, email
    `) as unknown as Array<{ id: string; email: string }>;

    const user = rows[0];
    if (!user) return failure("Tidak dapat membuat akunmu. Silakan coba lagi.");

    const token = await createSessionToken(user);
    await setSessionCookie(token);
    revalidatePath("/", "layout");

    return success("Selamat datang di NOCTURNE. Perjalanan pertamamu sudah menunggu.");
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: string }).code === "23505"
    ) {
      return failure("Email itu sudah terdaftar. Coba masuk saja.");
    }

    console.error("Registration failed", error);
    return failure(
      "Tidak dapat membuat akun saat ini. Periksa konfigurasi database lalu coba lagi.",
    );
  }
}

export async function loginAction(input: unknown): Promise<ActionResult> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);

  const { email, password } = parsed.data;

  try {
    const sql = getSql();
    const rows = (await sql`
      SELECT id, email, password_hash
      FROM users
      WHERE lower(email) = lower(${email})
      LIMIT 1
    `) as unknown as AuthUserRow[];

    const user = rows[0];
    if (!user) {
      return failure("Email atau kata sandi salah.");
    }

    const valid = await verifyPassword(password, user.password_hash);
    if (!valid) {
      return failure("Email atau kata sandi salah.");
    }

    const token = await createSessionToken(user);
    await setSessionCookie(token);
    revalidatePath("/", "layout");

    return success("Selamat datang kembali, penjelajah.");
  } catch (error) {
    console.error("Login failed", error);
    return failure(
      "Tidak dapat masuk saat ini. Periksa konfigurasi database lalu coba lagi.",
    );
  }
}

export async function logoutAction(): Promise<ActionResult> {
  try {
    await clearSessionCookie();
    revalidatePath("/", "layout");
    return success("Kamu sudah keluar.");
  } catch (error) {
    console.error("Logout failed", error);
    return failure(databaseErrorMessage(error));
  }
}
