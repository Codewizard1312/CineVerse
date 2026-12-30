import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/require-admin";
import { getStore } from "@/lib/data/store";
import { slugify } from "@/lib/utils";
import { adminContentSchema } from "@/lib/validation/schemas";

export async function GET() {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;
  return NextResponse.json({ titles: getStore().titles });
}

export async function POST(req: Request) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;
  const body = await req.json().catch(() => null);
  const parsed = adminContentSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid content payload." }, { status: 400 });

  const store = getStore();
  const slug = slugify(parsed.data.title) || `title-${crypto.randomUUID().slice(0, 6)}`;
  const id = store.titles.some((t) => t.id === slug) ? `${slug}-${crypto.randomUUID().slice(0, 4)}` : slug;
  const newTitle = {
    id, slug: id, ...parsed.data,
    releaseDate: `${parsed.data.releaseYear}-01-01`,
    popularityScore: 75,
    posterUrl: parsed.data.posterUrl || parsed.data.backdropUrl,
    accentColor: "#E50914",
    licenseAttribution: "Admin-added catalogue entry",
    dataSource: "demo_catalogue" as const,
    isRecentlyAdded: true,
    playbackSources: parsed.data.streamUrl ? [{ id: `${id}-src`, sourceType: parsed.data.streamType || "mp4", url: parsed.data.streamUrl, qualityLabel: parsed.data.streamType === "hls" ? "Adaptive HLS" : "HD MP4", isFullFeature: parsed.data.availabilityType !== "trailer_only", licenseNote: "Configured by admin" }] : [],
  };
  store.titles.unshift(newTitle);
  store.auditLogs.unshift({ id: `al-${crypto.randomUUID().slice(0, 8)}`, actorEmail: guard.session.email, action: "CREATE_TITLE", resourceType: "title", resourceId: id, summary: `Created "${newTitle.title}".`, createdAt: new Date().toISOString() });
  return NextResponse.json({ title: newTitle }, { status: 201 });
}
