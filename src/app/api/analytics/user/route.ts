import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";
import { getActiveProfileOrDefault, getStore } from "@/lib/data/store";

export async function GET() {
  const session = await getServerSession();
  const store = getStore();
  const profile = getActiveProfileOrDefault(session.isAuthenticated ? session.userId : null, session.activeProfileId);

  const history = store.history.filter((h) => h.profileId === profile.id);
  const totalSeconds = history.reduce((acc, h) => acc + h.watchedSeconds, 0);
  const moviesCompleted = history.filter((h) => h.completed && store.titles.find((t) => t.id === h.titleId)?.contentType === "movie").length;
  const episodesCompleted = history.filter((h) => h.completed && store.titles.find((t) => t.id === h.titleId)?.contentType === "tv").length;
  const avgCompletion = history.length > 0 ? Math.round(history.reduce((s, h) => s + h.completionPct, 0) / history.length) : 0;

  const genreCounts = new Map<string, number>();
  const langCounts = new Map<string, number>();
  for (const h of history) {
    const title = store.titles.find((t) => t.id === h.titleId);
    if (!title) continue;
    for (const g of title.genres) genreCounts.set(g, (genreCounts.get(g) ?? 0) + 1);
    langCounts.set(title.languageLabel, (langCounts.get(title.languageLabel) ?? 0) + 1);
  }

  const dayBuckets = new Map<string, number>();
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() - i);
    dayBuckets.set(d.toISOString().slice(0, 10), 0);
  }
  for (const ev of store.events) {
    if (ev.profileId === profile.id && (ev.eventType === "playback_start" || ev.eventType === "playback_complete")) {
      const key = ev.createdAt.slice(0, 10);
      if (dayBuckets.has(key)) dayBuckets.set(key, (dayBuckets.get(key) ?? 0) + Number(ev.metadata?.watchMinutes ?? 15));
    }
  }

  return NextResponse.json({
    profileName: profile.displayName,
    containsSyntheticDemoData: store.events.some((e) => e.profileId === profile.id && e.isSynthetic),
    summary: {
      totalWatchHours: Number((totalSeconds / 3600).toFixed(1)),
      totalWatchMinutes: Math.round(totalSeconds / 60),
      moviesCompleted,
      episodesCompleted,
      avgCompletionPct: avgCompletion,
      watchlistCount: (store.watchlists.get(profile.id) ?? new Set()).size,
      recommendationClicks: store.events.filter((e) => e.profileId === profile.id && e.eventType === "recommendation_click").length,
    },
    dailyActivity: Array.from(dayBuckets.entries()).map(([date, minutes]) => ({ date: date.slice(5), minutes })),
    favoriteGenres: Array.from(genreCounts.entries()).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count).slice(0, 6),
    languages: Array.from(langCounts.entries()).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count),
    recent: history.sort((a, b) => b.lastWatchedAt.localeCompare(a.lastWatchedAt)).slice(0, 6).map((h) => ({ ...h, title: store.titles.find((t) => t.id === h.titleId)?.title ?? h.titleId })),
  });
}
