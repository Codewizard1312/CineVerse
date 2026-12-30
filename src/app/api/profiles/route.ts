import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { ACTIVE_PROFILE_COOKIE, getCookieOptions, getServerSession } from "@/lib/auth/session";
import { getStore } from "@/lib/data/store";
import { profileCreateSchema } from "@/lib/validation/schemas";

export async function GET() {
  const session = await getServerSession();
  const store = getStore();
  const ownerId = session.isAuthenticated ? session.userId : "acc-demo-user";
  const profiles = store.profiles.filter((p) => p.accountId === ownerId);
  return NextResponse.json({ profiles, activeProfileId: session.activeProfileId });
}

export async function POST(req: Request) {
  const session = await getServerSession();
  const ownerId = session.isAuthenticated ? session.userId : "acc-demo-user";
  const store = getStore();
  const body = await req.json().catch(() => null);

  if (body && typeof body.selectProfileId === "string") {
    const target = store.profiles.find((p) => p.id === body.selectProfileId && p.accountId === ownerId);
    if (!target) return NextResponse.json({ error: "Profile not found or access denied." }, { status: 403 });
    const res = NextResponse.json({ activeProfile: target });
    res.cookies.set(ACTIVE_PROFILE_COOKIE, target.id, getCookieOptions());
    return res;
  }

  const parsed = profileCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid profile data." }, { status: 400 });
  }
  const owned = store.profiles.filter((p) => p.accountId === ownerId);
  if (owned.length >= 5) {
    return NextResponse.json({ error: "Maximum of 5 profiles allowed per account." }, { status: 400 });
  }

  const profile = {
    id: `prof-${crypto.randomUUID().slice(0, 8)}`,
    accountId: ownerId,
    displayName: parsed.data.displayName,
    avatarColor: parsed.data.avatarColor,
    avatarInitial: parsed.data.displayName[0]?.toUpperCase() || "V",
    avatarIcon: parsed.data.avatarIcon,
    preferredLanguage: parsed.data.preferredLanguage,
    favoriteGenres: parsed.data.favoriteGenres,
    isKids: parsed.data.isKids,
    maturityLimit: parsed.data.isKids ? "G" as const : parsed.data.maturityLimit,
    autoplayNext: parsed.data.autoplayNext,
    autoplayPreviews: parsed.data.autoplayPreviews,
    subtitleLanguage: parsed.data.subtitleLanguage,
    createdAt: new Date().toISOString(),
  };
  store.profiles.push(profile);
  return NextResponse.json({ profile }, { status: 201 });
}
