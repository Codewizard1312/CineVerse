import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { ACTIVE_PROFILE_COOKIE, getCookieOptions, hashPassword, SESSION_COOKIE_NAME, signSessionToken } from "@/lib/auth/session";
import { getStore } from "@/lib/data/store";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { registerSchema } from "@/lib/validation/schemas";

export async function POST(req: Request) {
  const rl = checkRateLimit(`register:${getClientIp(req)}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded. Try again later." }, { status: 429 });
  }
  const body = await req.json().catch(() => null);
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid registration details." }, { status: 400 });
  }

  const store = getStore();
  const emailLower = parsed.data.email.toLowerCase();
  if (store.accounts.some((a) => a.email.toLowerCase() === emailLower)) {
    return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
  }

  // Server ALWAYS assigns role = "user" (never from client metadata)
  const accountId = `acc-${crypto.randomUUID().slice(0, 8)}`;
  const profileId = `prof-${crypto.randomUUID().slice(0, 8)}`;
  const now = new Date().toISOString();

  store.accounts.push({
    id: accountId,
    email: emailLower,
    fullName: parsed.data.fullName,
    passwordHash: hashPassword(parsed.data.password),
    role: "user",
    createdAt: now,
  });

  store.profiles.push({
    id: profileId,
    accountId,
    displayName: parsed.data.fullName.split(" ")[0].slice(0, 24) || "Viewer",
    avatarColor: "#E50914",
    avatarInitial: (parsed.data.fullName[0] || "V").toUpperCase(),
    avatarIcon: "flame",
    preferredLanguage: "en",
    favoriteGenres: ["Science Fiction", "Thriller & Mystery"],
    isKids: false,
    maturityLimit: "TV-MA",
    autoplayNext: true,
    autoplayPreviews: false,
    subtitleLanguage: "en",
    createdAt: now,
  });

  const token = signSessionToken({
    userId: accountId,
    email: emailLower,
    fullName: parsed.data.fullName,
    role: "user",
    mode: "demo",
  });

  const res = NextResponse.json({
    user: { id: accountId, email: emailLower, fullName: parsed.data.fullName, role: "user" },
    activeProfileId: profileId,
    mode: "demo",
  }, { status: 201 });
  res.cookies.set(SESSION_COOKIE_NAME, token, getCookieOptions());
  res.cookies.set(ACTIVE_PROFILE_COOKIE, profileId, getCookieOptions());
  return res;
}
