import crypto from "node:crypto";
import type { Request, Response } from "express";
import { getEnv } from "./env.ts";

export const ADMIN_COOKIE_NAME = "ti_admin_session";
const COOKIE_NAME = ADMIN_COOKIE_NAME;
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

function signToken(payloadB64: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(payloadB64).digest("base64url");
}

function safeEqualString(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyAdminPassword(candidate: string): boolean {
  const { adminPassword } = getEnv();
  return safeEqualString(candidate, adminPassword);
}

export function createAdminSessionCookie(): string {
  const { sessionSecret } = getEnv();
  const payload = JSON.stringify({
    role: "admin",
    exp: Date.now() + SESSION_TTL_MS,
  });
  const payloadB64 = Buffer.from(payload, "utf8").toString("base64url");
  const sig = signToken(payloadB64, sessionSecret);
  return `${payloadB64}.${sig}`;
}

export const createSessionToken = createAdminSessionCookie;

export function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      out[key] = decodeURIComponent(val);
    }
  }
  return out;
}

export function isAdminAuthenticated(req: Request): boolean {
  const cookies = parseCookies(req.headers.cookie);
  const rawToken = cookies[COOKIE_NAME];
  if (!rawToken) return false;
  const parts = rawToken.split(".");
  if (parts.length !== 2) return false;
  const [payloadB64, sig] = parts;
  const { sessionSecret } = getEnv();
  const expectedSig = signToken(payloadB64, sessionSecret);
  if (!safeEqualString(sig, expectedSig)) return false;

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8")) as {
      role?: string;
      exp?: number;
    };
    return parsed.role === "admin" && typeof parsed.exp === "number" && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

export const isRequestAdmin = isAdminAuthenticated;

export function setAdminCookie(res: Response, token: string): void {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: SESSION_TTL_MS,
    path: "/",
  });
}

export function clearAdminCookie(res: Response): void {
  res.clearCookie(COOKIE_NAME, { path: "/" });
}

const rateBuckets = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const entry = rateBuckets.get(key);
  if (!entry || entry.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxRequests) {
    return false;
  }
  entry.count += 1;
  return true;
}
