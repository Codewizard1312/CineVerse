import { NextResponse } from "next/server";
import { ACTIVE_PROFILE_COOKIE, getCookieOptions, SESSION_COOKIE_NAME, signSessionToken, verifyPassword } from "@/lib/auth/session";
import { getStore } from "@/lib/data/store";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { loginSchema } from "@/lib/validation/schemas";

export async function POST(req: Request) {
  const rl = checkRateLimit(`login:${getClientIp(req)}`, 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many login attempts. Please retry shortly." }, { status: 429 });
  }
  const body = await req.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid email or password format." }, { status: 400 });
  }
  const store = getStore();
  const account = store.accounts.find((a) => a.email.toLowerCase() === parsed.data.email.toLowerCase());
  if (!account || !verifyPassword(parsed.data.password, account.passwordHash)) {
    return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
  }

  const defaultProfile = store.profiles.find((p) => p.accountId === account.id);
  const token = signSessionToken({
    userId: account.id,
    email: account.email,
    fullName: account.fullName,
    role: account.role,
    mode: "demo",
  });

  const res = NextResponse.json({
    user: { id: account.id, email: account.email, fullName: account.fullName, role: account.role },
    activeProfileId: defaultProfile?.id ?? "profile-main",
    mode: "demo",
  });
  res.cookies.set(SESSION_COOKIE_NAME, token, getCookieOptions());
  if (defaultProfile) {
    res.cookies.set(ACTIVE_PROFILE_COOKIE, defaultProfile.id, getCookieOptions());
  }
  return res;
}
