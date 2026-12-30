import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const SESSION_COOKIE = "lj_session";
export const CHALLENGE_COOKIE = "lj_challenge";
const SESSION_DAYS = 30;
const CHALLENGE_TTL_MS = 5 * 60 * 1000;

function secret(): string {
  const s = process.env.AUTH_SECRET;
  if (!s) throw new Error("Set AUTH_SECRET in the environment");
  return s;
}

function hmac(payload: string): string {
  return createHmac("sha256", secret()).update(payload).digest("hex");
}

function safeEqual(aStr: string, bStr: string): boolean {
  const a = Buffer.from(aStr);
  const b = Buffer.from(bStr);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function verifyPassword(password: string): boolean {
  const expected = process.env.AUTH_PASSWORD;
  if (!expected) throw new Error("Set AUTH_PASSWORD in the environment");
  return safeEqual(password, expected);
}

export function verifySetupSecret(secretInput: string): boolean {
  const expected = process.env.SETUP_SECRET;
  if (!expected) throw new Error("Set SETUP_SECRET in the environment");
  return safeEqual(secretInput, expected);
}

export function createSessionToken(): string {
  const expires = Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000;
  return `${expires}.${hmac(`v1:${expires}`)}`;
}

export function isValidSessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const [expRaw, sig, ...rest] = token.split(".");
  if (!sig || rest.length > 0) return false;
  const expires = Number(expRaw);
  if (!Number.isFinite(expires) || expires <= Date.now()) return false;
  return safeEqual(sig, hmac(`v1:${expires}`));
}

export function createChallengeToken(challenge: string): string {
  const expires = Date.now() + CHALLENGE_TTL_MS;
  const encoded = Buffer.from(challenge, "utf8").toString("base64url");
  return `${expires}.${encoded}.${hmac(`ch:${expires}:${encoded}`)}`;
}

export function verifyChallengeToken(token: string | undefined): string | null {
  if (!token) return null;
  const [expRaw, encoded, sig, ...rest] = token.split(".");
  if (!encoded || !sig || rest.length > 0) return null;
  const expires = Number(expRaw);
  if (!Number.isFinite(expires) || expires <= Date.now()) return null;
  if (!safeEqual(sig, hmac(`ch:${expires}:${encoded}`))) return null;
  return Buffer.from(encoded, "base64url").toString("utf8");
}

export async function hasWriteSession(): Promise<boolean> {
  const store = await cookies();
  return isValidSessionToken(store.get(SESSION_COOKIE)?.value);
}
