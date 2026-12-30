import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/require-admin";
import { getStore } from "@/lib/data/store";
import { reportStatusSchema } from "@/lib/validation/schemas";

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;
  const { id } = await context.params;
  const body = await req.json().catch(() => null);
  const parsed = reportStatusSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  const store = getStore();
  const rep = store.reports.find((r) => r.id === id);
  if (!rep) return NextResponse.json({ error: "Report not found." }, { status: 404 });
  rep.status = parsed.data.status;
  store.auditLogs.unshift({ id: `al-${crypto.randomUUID().slice(0, 8)}`, actorEmail: guard.session.email, action: "MODERATE_REPORT", resourceType: "report", resourceId: id, summary: `Report ${id} -> ${rep.status}.`, createdAt: new Date().toISOString() });
  return NextResponse.json({ report: rep });
}
