import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";
import { getStore } from "@/lib/data/store";
import { z } from "zod";

const evSchema = z.object({
  eventType: z.enum(["page_view", "playback_start", "playback_complete", "playback_error", "search", "watchlist_add", "watchlist_remove", "rating", "recommendation_click"]),
  titleId: z.string().max(120).optional(),
  metadata: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
});

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = evSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid event." }, { status: 400 });
  const session = await getServerSession();
  getStore().events.push({
    id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    accountId: session.isAuthenticated ? session.userId : null,
    profileId: session.activeProfileId,
    titleId: parsed.data.titleId ?? null,
    eventType: parsed.data.eventType,
    metadata: parsed.data.metadata,
    isSynthetic: false,
    createdAt: new Date().toISOString(),
  });
  return NextResponse.json({ ok: true });
}
