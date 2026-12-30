import { NextResponse } from "next/server";
import { ACTIVE_PROFILE_COOKIE, SESSION_COOKIE_NAME } from "@/lib/auth/session";

export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE_NAME, "", { httpOnly: true, path: "/", maxAge: 0 });
  res.cookies.set(ACTIVE_PROFILE_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
  return res;
}
