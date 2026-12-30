import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";
import { getActiveProfileOrDefault, getStore } from "@/lib/data/store";
import { reportSchema } from "@/lib/validation/schemas";

export async function GET() {
  const session = await getServerSession();
  const store = getStore();
  if (session.role === "admin") return NextResponse.json({ reports: store.reports });
  const profile = getActiveProfileOrDefault(session.isAuthenticated ? session.userId : null, session.activeProfileId);
  return NextResponse.json({ reports: store.reports.filter((r) => r.profileId === profile.id) });
}

export async function POST(req: Request) {
  const session = await getServerSession();
  const body = await req.json().catch(() => null);
  const parsed = reportSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Please fill out all report fields." }, { status: 400 });
  const store = getStore();
  const profile = getActiveProfileOrDefault(session.isAuthenticated ? session.userId : null, session.activeProfileId);
  const report = { id: `rep-${crypto.randomUUID().slice(0, 8)}`, profileId: profile.id, titleId: parsed.data.titleId, reason: parsed.data.reason, details: parsed.data.details, status: "open" as const, createdAt: new Date().toISOString() };
  store.reports.unshift(report);
  return NextResponse.json({ report }, { status: 201 });
}
