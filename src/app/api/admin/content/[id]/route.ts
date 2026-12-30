import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/require-admin";
import { getStore } from "@/lib/data/store";
import { adminContentSchema } from "@/lib/validation/schemas";

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;
  const { id } = await context.params;
  const store = getStore();
  const idx = store.titles.findIndex((t) => t.id === id);
  if (idx === -1) return NextResponse.json({ error: "Title not found." }, { status: 404 });
  const body = await req.json().catch(() => null);
  const parsed = adminContentSchema.partial().safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid update payload." }, { status: 400 });
  store.titles[idx] = { ...store.titles[idx], ...parsed.data };
  store.auditLogs.unshift({ id: `al-${crypto.randomUUID().slice(0, 8)}`, actorEmail: guard.session.email, action: "UPDATE_TITLE", resourceType: "title", resourceId: id, summary: `Updated "${store.titles[idx].title}".`, createdAt: new Date().toISOString() });
  return NextResponse.json({ title: store.titles[idx] });
}

export async function DELETE(_req: Request, context: { params: Promise<{ id: string }> }) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;
  const { id } = await context.params;
  const store = getStore();
  const target = store.titles.find((t) => t.id === id);
  if (!target) return NextResponse.json({ error: "Title not found." }, { status: 404 });
  store.titles = store.titles.filter((t) => t.id !== id);
  store.auditLogs.unshift({ id: `al-${crypto.randomUUID().slice(0, 8)}`, actorEmail: guard.session.email, action: "DELETE_TITLE", resourceType: "title", resourceId: id, summary: `Deleted "${target.title}".`, createdAt: new Date().toISOString() });
  return NextResponse.json({ ok: true });
}
