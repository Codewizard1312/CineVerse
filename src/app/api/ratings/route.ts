import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";
import { getActiveProfileOrDefault, getStore } from "@/lib/data/store";
import { ratingSchema } from "@/lib/validation/schemas";

export async function GET() {
  const session = await getServerSession();
  const store = getStore();
  const profile = getActiveProfileOrDefault(session.isAuthenticated ? session.userId : null, session.activeProfileId);
  return NextResponse.json({ profileId: profile.id, ratings: Array.from(store.ratings.values()).filter((r) => r.profileId === profile.id) });
}

export async function POST(req: Request) {
  const session = await getServerSession();
  const body = await req.json().catch(() => null);
  const parsed = ratingSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid rating payload." }, { status: 400 });
  const store = getStore();
  const profile = getActiveProfileOrDefault(session.isAuthenticated ? session.userId : null, session.activeProfileId);
  const key = `${profile.id}:${parsed.data.titleId}`;
  const prev = store.ratings.get(key);
  const entry = {
    profileId: profile.id,
    titleId: parsed.data.titleId,
    reaction: parsed.data.reaction !== undefined ? parsed.data.reaction : prev?.reaction ?? null,
    starRating: parsed.data.starRating !== undefined ? parsed.data.starRating : prev?.starRating ?? null,
    updatedAt: new Date().toISOString(),
  };
  store.ratings.set(key, entry);
  store.events.push({ id: `ev-rt-${Date.now()}`, accountId: session.isAuthenticated ? session.userId : null, profileId: profile.id, titleId: parsed.data.titleId, eventType: "rating", metadata: { reaction: entry.reaction ?? "none" }, isSynthetic: false, createdAt: entry.updatedAt });
  return NextResponse.json({ ok: true, rating: entry });
}
