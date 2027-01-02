import { NextRequest } from "next/server";

export const ADMIN_SESSION_COOKIE = "sb_admin_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface AdminSessionPayload {
  email: string;
  role: string;
  iat: number;
  exp: number;
}

function getSigningSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    process.env.FIREBASE_PRIVATE_KEY ||
    process.env.GEMINI_API_KEY ||
    "sb-valencia-fallback-dev-secret-change-in-env"
  );
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(input: string): Uint8Array | null {
  try {
    const padded = input.replace(/-/g, "+").replace(/_/g, "/") +
      "=".repeat((4 - (input.length % 4)) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

async function importHmacKey(secret: string): Promise<CryptoKey> {
  const enc = new TextEncoder();
  return crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

/**
 * Create a signed HMAC-SHA256 admin session token for use in an httpOnly cookie.
 */
export async function createAdminSessionToken(
  email: string,
  role = "Administrator",
): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const payload: AdminSessionPayload = {
    email: email.toLowerCase().trim(),
    role,
    iat: now,
    exp: now + SESSION_MAX_AGE_SECONDS,
  };
  const payloadBytes = new TextEncoder().encode(JSON.stringify(payload));
  const payloadPart = toBase64Url(payloadBytes);

  const key = await importHmacKey(getSigningSecret());
  const sigBuffer = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(payloadPart),
  );
  const sigPart = toBase64Url(new Uint8Array(sigBuffer));
  return `${payloadPart}.${sigPart}`;
}

/**
 * Verify a signed admin session cookie token in both Next.js proxy and API routes.
 */
export async function verifyAdminSessionToken(
  token?: string | null,
): Promise<AdminSessionPayload | null> {
  if (!token || !token.includes(".")) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payloadPart, sigPart] = parts;

  const sigBytes = fromBase64Url(sigPart);
  const payloadBytes = fromBase64Url(payloadPart);
  if (!sigBytes || !payloadBytes) return null;

  try {
    const key = await importHmacKey(getSigningSecret());
    const sigCopy = new Uint8Array(sigBytes.length);
    sigCopy.set(sigBytes);
    const valid = await crypto.subtle.verify(
      "HMAC",
      key,
      sigCopy,
      new TextEncoder().encode(payloadPart),
    );
    if (!valid) return null;

    const payload = JSON.parse(
      new TextDecoder().decode(payloadBytes),
    ) as AdminSessionPayload;
    const now = Math.floor(Date.now() / 1000);
    if (!payload.email || !payload.exp || payload.exp < now) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export async function getAdminSessionFromRequest(
  request: NextRequest,
): Promise<AdminSessionPayload | null> {
  const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  return verifyAdminSessionToken(token);
}

export function adminCookieOptions(request?: NextRequest) {
  const isHttps = request
    ? request.nextUrl.protocol === "https:" ||
      request.headers.get("x-forwarded-proto") === "https"
    : process.env.NODE_ENV === "production";

  return {
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: isHttps,
  };
}
