import type { AuthenticatorTransport } from "@simplewebauthn/server";

export const RP_NAME = "Learn Journal";
export const MAX_PASSKEYS = 2;
export const OWNER_USER_ID = new TextEncoder().encode("learn-journal-owner");
export const OWNER_USER_NAME = "owner";

export function getWebAuthnConfig() {
  const isProd = process.env.NODE_ENV === "production";
  const rpID = process.env.WEBAUTHN_RP_ID ?? (isProd ? "learn-journal-henna.vercel.app" : "localhost");
  const origin =
    process.env.WEBAUTHN_ORIGIN ??
    (isProd ? "https://learn-journal-henna.vercel.app" : "http://localhost:3000");

  return { rpID, origin };
}

export function setChallengeCookie(
  response: { cookies: { set: (name: string, value: string, opts: Record<string, unknown>) => void } },
  name: string,
  token: string,
) {
  response.cookies.set(name, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 5 * 60,
  });
}

export function clearCookie(
  response: { cookies: { set: (name: string, value: string, opts: Record<string, unknown>) => void } },
  name: string,
) {
  response.cookies.set(name, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export function setSessionCookie(
  response: { cookies: { set: (name: string, value: string, opts: Record<string, unknown>) => void } },
  name: string,
  token: string,
) {
  response.cookies.set(name, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 30 * 24 * 60 * 60,
  });
}

export function toTransports(transports: string[]): AuthenticatorTransport[] {
  return transports as AuthenticatorTransport[];
}
