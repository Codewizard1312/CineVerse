import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";
import { getActiveProfileOrDefault, getStore } from "@/lib/data/store";

export async function GET() {
  const session = await getServerSession();
  const store = getStore();
  const profile = getActiveProfileOrDefault(session.isAuthenticated ? session.userId : null, session.activeProfileId);
  const items = store.notifications.filter((n) => n.profileId === null || n.profileId === profile.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return NextResponse.json({ items, unreadCount: items.filter((n) => !n.isRead).length });
}

export async function PATCH(req: Request) {
  const session = await getServerSession();
  const store = getStore();
  const profile = getActiveProfileOrDefault(session.isAuthenticated ? session.userId : null, session.activeProfileId);
  const body = await req.json().catch(() => ({}));
  if (body.markAll) {
    store.notifications = store.notifications.map((n) => n.profileId === null || n.profileId === profile.id ? { ...n, isRead: true } : n);
  } else if (typeof body.id === "string") {
    store.notifications = store.notifications.map((n) => n.id === body.id ? { ...n, isRead: true } : n);
  }
  return NextResponse.json({ ok: true });
}
