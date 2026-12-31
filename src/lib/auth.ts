import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "cw_admin";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7;

function secret() {
  const password = process.env.ADMIN_PASSWORD || "";
  return `callista-archive::v1::${process.env.ADMIN_SESSION_SECRET || password}`;
}

export function adminConfigured() {
  return Boolean(process.env.ADMIN_PASSWORD);
}

function sign(payload: string) {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

function digest(value: string) {
  return createHash("sha256").update(value).digest();
}

export function checkPassword(input: unknown) {
  if (typeof input !== "string" || !process.env.ADMIN_PASSWORD) return false;
  return timingSafeEqual(digest(input), digest(process.env.ADMIN_PASSWORD));
}

export function createSessionToken() {
  const payload = Buffer.from(JSON.stringify({ sub: "admin", exp: Date.now() + SESSION_TTL_MS })).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function verifySessionToken(token: string | undefined | null) {
  if (!token || !process.env.ADMIN_PASSWORD) return false;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return false;
  const expected = sign(payload);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { sub?: string; exp?: number };
    return data.sub === "admin" && typeof data.exp === "number" && data.exp > Date.now();
  } catch {
    return false;
  }
}

export async function isAdminSession() {
  const store = await cookies();
  return verifySessionToken(store.get(ADMIN_COOKIE)?.value);
}

export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: SESSION_TTL_MS / 1000,
};

export function unauthorized() {
  return Response.json({ error: "Sesi admin tidak valid. Silakan masuk lagi." }, { status: 401 });
}
