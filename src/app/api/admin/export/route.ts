import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/require-admin";
import { getStore } from "@/lib/data/store";
import { escapeCsvCell } from "@/lib/utils";

export async function GET() {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;
  const store = getStore();
  const header = ["id", "event_type", "title_id", "is_synthetic", "created_at"].join(",");
  const rows = store.events.slice(-500).map((e) => [e.id, e.eventType, e.titleId ?? "", e.isSynthetic, e.createdAt].map(escapeCsvCell).join(","));
  return new NextResponse([header, ...rows].join("\n"), {
    status: 200,
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="cineverse-analytics.csv"' },
  });
}
