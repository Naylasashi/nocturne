import "server-only";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { cache } from "react";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, SESSION_MAX_AGE } from "@/lib/constants";
import { getSql } from "@/lib/db";
import { mapUser, type UserRow } from "@/lib/data/mappers";
import type { SessionPayload, User } from "@/types";

function getSecret() {
  const secret = process.env.AUTH_SECRET;

  if (!secret) {
    throw new Error(
      "AUTH_SECRET is not configured. Generate a long random value and add it to your environment variables.",
    );
  }

  return new TextEncoder().encode(secret);
}

export async function createSessionToken(user: Pick<User, "id" | "email">) {
  return new SignJWT({ sub: user.id, email: user.email })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(getSecret());
}

export async function setSessionCookie(token: string) {
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

async function readSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getSecret());
    if (!payload.sub || typeof payload.email !== "string") return null;
    return { sub: payload.sub, email: payload.email };
  } catch {
    return null;
  }
}

export const getSessionUser = cache(async (): Promise<User | null> => {
  const session = await readSession();
  if (!session) return null;

  try {
    const sql = getSql();
    const rows = (await sql`
      SELECT id, name, email, avatar_url, preferred_currency, created_at, updated_at
      FROM users
      WHERE id = ${session.sub}
      LIMIT 1
    `) as unknown as UserRow[];

    if (!rows[0]) return null;
    return mapUser(rows[0]);
  } catch (error) {
    console.error("Failed to load the authenticated user", error);
    return null;
  }
});

export async function requireUser(): Promise<User> {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  return user;
}
