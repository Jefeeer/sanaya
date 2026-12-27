import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

/**
 * One admin account and an HMAC-signed session cookie.
 * On Vercel the password and signing secret come only from ADMIN_PASSWORD and ADMIN_SESSION_SECRET: this repo is
 * public, so without them nobody can sign in. Elsewhere the demo password works.
 * ponytail: one shared account; add real accounts when more than one person needs their own login.
 */
const ADMIN = { email: "admin@sanaya.ph", name: "Sanaya Admin" };
const local = !process.env.VERCEL;
const password = process.env.ADMIN_PASSWORD || (local ? "sanaya2026" : "");
const secret = process.env.ADMIN_SESSION_SECRET || (local ? "dev-only-secret" : "");

/** Shown on the login page, only where the demo password is the one in use. */
export const demoLogin = local && !process.env.ADMIN_PASSWORD ? { email: ADMIN.email, password } : null;

const COOKIE = "sanaya_admin";
const MAX_AGE = 60 * 60 * 8; // 8 hours

// The password is part of the key, so changing it signs everyone out.
const sign = (payload: string) => createHmac("sha256", `${secret}:${password}`).update(payload).digest("base64url");

function safeEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function checkCredentials(email: string, attempt: string) {
  return !!secret && !!password && safeEqual(email.trim().toLowerCase(), ADMIN.email) && safeEqual(attempt, password);
}

export async function startSession() {
  const payload = `${ADMIN.email}.${Date.now() + MAX_AGE * 1000}`;
  (await cookies()).set(COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function getAdmin() {
  const value = (await cookies()).get(COOKIE)?.value;
  if (!value || !secret || !password) return null;
  const cut = value.lastIndexOf(".");
  const payload = value.slice(0, cut);
  if (!safeEqual(value.slice(cut + 1), sign(payload))) return null;
  const expires = Number(payload.slice(payload.lastIndexOf(".") + 1));
  if (!(expires > Date.now())) return null;
  return ADMIN;
}

/** Call at the top of every admin page and admin server action. */
export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}
