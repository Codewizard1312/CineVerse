import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/require-admin";
import { getStore } from "@/lib/data/store";
import { roleUpdateSchema } from "@/lib/validation/schemas";

export async function GET() {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;
  const store = getStore();
  const users = store.accounts.map((a) => ({
    id: a.id, email: a.email, fullName: a.fullName, role: a.role,
    profileCount: store.profiles.filter((p) => p.accountId === a.id).length,
    createdAt: a.createdAt,
  }));
  return NextResponse.json({ users, reports: store.reports, auditLogs: store.auditLogs });
}

export async function PATCH(req: Request) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;
  const body = await req.json().catch(() => null);
  const parsed = roleUpdateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid role payload." }, { status: 400 });
  const store = getStore();
  const acc = store.accounts.find((a) => a.id === parsed.data.accountId);
  if (!acc) return NextResponse.json({ error: "Account not found." }, { status: 404 });
  const prev = acc.role;
  acc.role = parsed.data.role;
  store.auditLogs.unshift({ id: `al-${crypto.randomUUID().slice(0, 8)}`, actorEmail: guard.session.email, action: "CHANGE_ROLE", resourceType: "account", resourceId: acc.id, summary: `Changed ${acc.email} role ${prev} -> ${acc.role}.`, createdAt: new Date().toISOString() });
  return NextResponse.json({ ok: true, user: { id: acc.id, email: acc.email, role: acc.role } });
}
