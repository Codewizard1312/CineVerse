import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/require-admin";
import { getStore } from "@/lib/data/store";

export async function GET() {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;
  const store = getStore();
  const starts = store.events.filter((e) => e.eventType === "playback_start");
  const completes = store.events.filter((e) => e.eventType === "playback_complete");
  const errors = store.events.filter((e) => e.eventType === "playback_error");
  const totalWatchMins = starts.reduce((acc, e) => acc + Number(e.metadata?.watchMinutes ?? 15), 0);

  const dayMap = new Map<string, { date: string; starts: number; completes: number }>();
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() - i);
    const k = d.toISOString().slice(0, 10);
    dayMap.set(k, { date: k.slice(5), starts: 0, completes: 0 });
  }
  for (const e of store.events) {
    const b = dayMap.get(e.createdAt.slice(0, 10));
    if (!b) continue;
    if (e.eventType === "playback_start") b.starts += 1;
    if (e.eventType === "playback_complete") b.completes += 1;
  }

  const titlePlays = new Map<string, number>();
  const genrePlays = new Map<string, number>();
  for (const e of starts) {
    if (!e.titleId) continue;
    titlePlays.set(e.titleId, (titlePlays.get(e.titleId) ?? 0) + 1);
    const t = store.titles.find((x) => x.id === e.titleId);
    if (t) for (const g of t.genres) genrePlays.set(g, (genrePlays.get(g) ?? 0) + 1);
  }
  const searchMap = new Map<string, number>();
  for (const e of store.events) {
    if (e.eventType === "search" && typeof e.metadata?.query === "string") {
      const q = e.metadata.query.toLowerCase();
      searchMap.set(q, (searchMap.get(q) ?? 0) + 1);
    }
  }

  return NextResponse.json({
    containsSyntheticDemoData: true,
    kpis: {
      totalUsers: store.accounts.length,
      activeProfiles: store.profiles.length,
      catalogueSize: store.titles.length,
      publishedCount: store.titles.filter((t) => t.isPublished).length,
      totalViewingHours: Math.round(totalWatchMins / 60),
      playbackStarts: starts.length,
      completionRate: starts.length ? Math.round((completes.length / starts.length) * 100) : 0,
      errorRate: starts.length ? Number(((errors.length / starts.length) * 100).toFixed(2)) : 0,
      openReports: store.reports.filter((r) => r.status === "open").length,
      dauEstimate: Math.max(1, new Set(starts.filter((e) => e.createdAt >= new Date(Date.now() - 86400_000).toISOString()).map((e) => e.profileId)).size),
      mauEstimate: store.profiles.length,
    },
    engagementTrend: Array.from(dayMap.values()),
    popularTitles: Array.from(titlePlays.entries()).map(([id, plays]) => ({ id, title: store.titles.find((t) => t.id === id)?.title ?? id, plays })).sort((a, b) => b.plays - a.plays).slice(0, 8),
    topGenres: Array.from(genrePlays.entries()).map(([name, plays]) => ({ name, plays })).sort((a, b) => b.plays - a.plays).slice(0, 6),
    searchTrends: Array.from(searchMap.entries()).map(([query, count]) => ({ query, count })).sort((a, b) => b.count - a.count).slice(0, 8),
  });
}
