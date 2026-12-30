import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";
import { getActiveProfileOrDefault, getStore } from "@/lib/data/store";

export async function GET() {
  const session = await getServerSession();
  const store = getStore();
  const profile = getActiveProfileOrDefault(session.isAuthenticated ? session.userId : null, session.activeProfileId);
  const items = store.history
    .filter((h) => h.profileId === profile.id)
    .sort((a, b) => b.lastWatchedAt.localeCompare(a.lastWatchedAt))
    .map((h) => ({ ...h, title: store.titles.find((t) => t.id === h.titleId) ?? null }))
    .filter((x) => x.title !== null);
  return NextResponse.json({ profileId: profile.id, items });
}

export async function DELETE(req: Request) {
  const session = await getServerSession();
  const store = getStore();
  const profile = getActiveProfileOrDefault(session.isAuthenticated ? session.userId : null, session.activeProfileId);
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (searchParams.get("all") === "true") {
    store.history = store.history.filter((h) => h.profileId !== profile.id);
    for (const [k, v] of store.progress.entries()) {
      if (v.profileId === profile.id) store.progress.delete(k);
    }
    return NextResponse.json({ ok: true, cleared: true });
  }
  if (!id) return NextResponse.json({ error: "Missing history id." }, { status: 400 });
  store.history = store.history.filter((h) => !(h.id === id && h.profileId === profile.id));
  return NextResponse.json({ ok: true });
}
