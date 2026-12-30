import crypto from "node:crypto";
import { cookies } from "next/headers";
import type { AuthSession, UserRole } from "@/types/cineverse";

export const SESSION_COOKIE_NAME = "cv_session";
export const ACTIVE_PROFILE_COOKIE = "cv_profile";

// Fallback deterministic dev secret only when SESSION_SECRET env is absent
function getSigningSecret(): string {
  return process.env.SESSION_SECRET || "cineverse-demo-ephemeral-signing-key-change-in-prod-v1";
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

interface SessionPayload {
  userId: string;
  email: string;
  fullName: string;
  role: UserRole;
  mode: "demo" | "supabase";
  exp: number;
}

export function signSessionToken(payload: Omit<SessionPayload, "exp">, ttlSeconds = 60 * 60 * 24 * 7): string {
  const full: SessionPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const encoded = Buffer.from(JSON.stringify(full), "utf8").toString("base64url");
  const sig = crypto.createHmac("sha256", getSigningSecret()).update(encoded).digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string | undefined | null): SessionPayload | null {
  if (!token || typeof token !== "string") return null;
  const dot = token.indexOf(".");
  if (dot <= 0) return null;
  const encoded = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expected = crypto.createHmac("sha256", getSigningSecret()).update(encoded).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as SessionPayload;
    if (!parsed.userId || !parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) return null;
    if (!["guest", "user", "admin"].includes(parsed.role)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export const GUEST_SESSION: AuthSession = {
  userId: "guest-demo",
  email: "guest@cineverse.demo",
  fullName: "Guest Viewer",
  role: "guest",
  mode: "demo",
  activeProfileId: "profile-main",
  isAuthenticated: false,
};

export async function getServerSession(): Promise<AuthSession> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const activeProfileId = cookieStore.get(ACTIVE_PROFILE_COOKIE)?.value || "profile-main";
  const payload = verifySessionToken(rawToken);
  if (!payload) {
    return { ...GUEST_SESSION, activeProfileId };
  }
  return {
    userId: payload.userId,
    email: payload.email,
    fullName: payload.fullName,
    role: payload.role,
    mode: payload.mode,
    activeProfileId,
    isAuthenticated: true,
  };
}

export function getCookieOptions(maxAge = 60 * 60 * 24 * 7) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: Boolean(process.env.VERCEL === "1" || process.env.NEXT_PUBLIC_APP_URL?.startsWith("https://")),
    path: "/",
    maxAge,
  };
}
