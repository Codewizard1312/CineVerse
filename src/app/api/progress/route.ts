import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";
import { getActiveProfileOrDefault, getStore } from "@/lib/data/store";
import { progressSchema } from "@/lib/validation/schemas";

export async function GET() {
  const session = await getServerSession();
  const store = getStore();
  const profile = getActiveProfileOrDefault(session.isAuthenticated ? session.userId : null, session.activeProfileId);
  const items = Array.from(store.progress.values())
    .filter((p) => p.profileId === profile.id)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .map((p) => ({ ...p, title: store.titles.find((t) => t.id === p.titleId) ?? null }))
    .filter((x) => x.title !== null);
  return NextResponse.json({ profileId: profile.id, items });
}

export async function POST(req: Request) {
  const session = await getServerSession();
  const body = await req.json().catch(() => null);
  const parsed = progressSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid progress payload." }, { status: 400 });
  const store = getStore();
  const profile = getActiveProfileOrDefault(session.isAuthenticated ? session.userId : null, session.activeProfileId);
  const { titleId, episodeId, positionSeconds, durationSeconds } = parsed.data;
  const pct = durationSeconds > 0 ? Math.min(100, Math.round((positionSeconds / durationSeconds) * 100)) : 0;
  const key = `${profile.id}:${titleId}:${episodeId ?? ""}`;
  const now = new Date().toISOString();
  const entry = { profileId: profile.id, titleId, episodeId: episodeId ?? null, positionSeconds, durationSeconds, progressPct: pct, updatedAt: now };
  store.progress.set(key, entry);
  const histIdx = store.history.findIndex((h) => h.profileId === profile.id && h.titleId === titleId && (h.episodeId ?? null) === (episodeId ?? null));
  const completed = pct >= 90;
  if (histIdx >= 0) {
    store.history[histIdx] = { ...store.history[histIdx], watchedSeconds: Math.round(positionSeconds), durationSeconds: Math.round(durationSeconds), completionPct: pct, completed, lastWatchedAt: now };
  } else {
    store.history.unshift({ id: `h-${Date.now()}`, profileId: profile.id, titleId, episodeId: episodeId ?? null, watchedSeconds: Math.round(positionSeconds), durationSeconds: Math.round(durationSeconds), completionPct: pct, completed, lastWatchedAt: now });
  }
  return NextResponse.json({ ok: true, entry });
}

export async function DELETE(req: Request) {
  const session = await getServerSession();
  const { searchParams } = new URL(req.url);
  const titleId = searchParams.get("titleId");
  const episodeId = searchParams.get("episodeId") ?? "";
  if (!titleId) return NextResponse.json({ error: "Missing titleId." }, { status: 400 });
  const store = getStore();
  const profile = getActiveProfileOrDefault(session.isAuthenticated ? session.userId : null, session.activeProfileId);
  store.progress.delete(`${profile.id}:${titleId}:${episodeId}`);
  return NextResponse.json({ ok: true });
}
