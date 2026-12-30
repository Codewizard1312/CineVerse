import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";
import { getActiveProfileOrDefault, getStore } from "@/lib/data/store";
import { watchlistSchema } from "@/lib/validation/schemas";

export async function GET() {
  const session = await getServerSession();
  const store = getStore();
  const profile = getActiveProfileOrDefault(session.isAuthenticated ? session.userId : null, session.activeProfileId);
  const ids = Array.from(store.watchlists.get(profile.id) ?? []);
  const items = ids.map((id) => store.titles.find((t) => t.id === id)).filter(Boolean);
  return NextResponse.json({ profileId: profile.id, titleIds: ids, items });
}

export async function POST(req: Request) {
  const session = await getServerSession();
  const body = await req.json().catch(() => null);
  const parsed = watchlistSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid titleId." }, { status: 400 });
  const store = getStore();
  const profile = getActiveProfileOrDefault(session.isAuthenticated ? session.userId : null, session.activeProfileId);
  if (!store.titles.some((t) => t.id === parsed.data.titleId)) {
    return NextResponse.json({ error: "Title not found." }, { status: 404 });
  }
  let set = store.watchlists.get(profile.id);
  if (!set) { set = new Set(); store.watchlists.set(profile.id, set); }
  set.add(parsed.data.titleId);
  store.events.push({ id: `ev-wl-${Date.now()}`, accountId: session.isAuthenticated ? session.userId : null, profileId: profile.id, titleId: parsed.data.titleId, eventType: "watchlist_add", isSynthetic: false, createdAt: new Date().toISOString() });
  return NextResponse.json({ ok: true, titleIds: Array.from(set) });
}

export async function DELETE(req: Request) {
  const session = await getServerSession();
  const { searchParams } = new URL(req.url);
  const titleId = searchParams.get("titleId");
  if (!titleId) return NextResponse.json({ error: "Missing titleId." }, { status: 400 });
  const store = getStore();
  const profile = getActiveProfileOrDefault(session.isAuthenticated ? session.userId : null, session.activeProfileId);
  const set = store.watchlists.get(profile.id);
  set?.delete(titleId);
  return NextResponse.json({ ok: true, titleIds: Array.from(set ?? []) });
}
