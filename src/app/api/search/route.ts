import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";
import { POPULAR_SEARCHES } from "@/lib/data/catalogue";
import { getStore, queryTitles } from "@/lib/data/store";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") || "").trim();
  const typeParam = searchParams.get("type");
  const sortParam = searchParams.get("sort");
  const yearNum = Number(searchParams.get("year") || "");
  const minRatingNum = Number(searchParams.get("minRating") || "");

  const result = queryTitles({
    q: q || undefined,
    type: typeParam === "movie" || typeParam === "tv" ? typeParam : "all",
    genre: searchParams.get("genre") || undefined,
    language: searchParams.get("language") || undefined,
    year: Number.isFinite(yearNum) && yearNum > 1888 ? yearNum : undefined,
    minRating: Number.isFinite(minRatingNum) && minRatingNum > 0 ? minRatingNum : undefined,
    kidsOnly: searchParams.get("kidsOnly") === "true",
    sort: sortParam === "rating" || sortParam === "newest" || sortParam === "title" ? sortParam : "popularity",
    limit: 40,
  });

  const session = await getServerSession();
  const store = getStore();
  const recent = store.searchHistory.get(session.activeProfileId) ?? [];

  if (q.length >= 2) {
    const updated = [q, ...recent.filter((r) => r.toLowerCase() !== q.toLowerCase())].slice(0, 8);
    store.searchHistory.set(session.activeProfileId, updated);
    store.events.push({
      id: `ev-q-${Date.now()}`,
      accountId: session.isAuthenticated ? session.userId : null,
      profileId: session.activeProfileId,
      eventType: "search",
      metadata: { query: q, results: result.total },
      isSynthetic: false,
      createdAt: new Date().toISOString(),
    });
  }

  return NextResponse.json({
    ...result,
    query: q,
    recentSearches: store.searchHistory.get(session.activeProfileId) ?? [],
    popularSearches: POPULAR_SEARCHES,
    suggestions: q
      ? result.items.slice(0, 5).map((t) => ({ id: t.id, title: t.title, contentType: t.contentType, releaseYear: t.releaseYear }))
      : [],
  });
}
