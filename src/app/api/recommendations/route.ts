import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";
import { getActiveProfileOrDefault, getStore } from "@/lib/data/store";
import { generateRecommendations, getSimilarTitles } from "@/lib/recommendations/engine";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const store = getStore();
  const session = await getServerSession();
  const profile = getActiveProfileOrDefault(session.isAuthenticated ? session.userId : null, session.activeProfileId);
  const targetId = searchParams.get("similarTo");
  const limit = Math.min(24, Math.max(1, Number(searchParams.get("limit") || 12)));

  if (targetId) {
    const items = getSimilarTitles(store.titles, targetId, limit, profile.isKids);
    return NextResponse.json({ algorithm: "tfidf_cosine_similar_v1", profileId: profile.id, items });
  }

  const history = store.history.filter((h) => h.profileId === profile.id);
  const ratings = Array.from(store.ratings.values()).filter((r) => r.profileId === profile.id);
  const watchlistIds = Array.from(store.watchlists.get(profile.id) ?? []);

  const items = generateRecommendations({
    catalogue: store.titles,
    profile,
    history,
    ratings,
    watchlistIds,
    limit,
    excludeWatched: searchParams.get("excludeWatched") === "true",
  });

  return NextResponse.json({
    algorithm: "tfidf_cosine_hybrid_mmr_v1",
    profileId: profile.id,
    isKidsFiltered: profile.isKids,
    coldStart: history.length === 0 && ratings.length === 0 && watchlistIds.length === 0,
    items,
  });
}
