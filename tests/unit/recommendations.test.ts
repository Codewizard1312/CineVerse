import { describe, it, expect } from "vitest";
import { SEED_TITLES } from "@/lib/data/catalogue";
import { generateRecommendations, getSimilarTitles } from "@/lib/recommendations/engine";
import { isKidsSafeRating } from "@/lib/utils";
import type { ViewingProfile } from "@/types/cineverse";

const adultProfile: ViewingProfile = {
  id: "p1", accountId: "a1", displayName: "Alex", avatarColor: "#E50914", avatarInitial: "A",
  avatarIcon: "flame", preferredLanguage: "en", favoriteGenres: ["Science Fiction", "Thriller & Mystery"],
  isKids: false, maturityLimit: "TV-MA", autoplayNext: true, autoplayPreviews: false,
  subtitleLanguage: "en", createdAt: new Date().toISOString(),
};

const kidsProfile: ViewingProfile = {
  ...adultProfile, id: "p-kids", displayName: "Kids", isKids: true, maturityLimit: "G",
  favoriteGenres: ["Kids & Family", "Fantasy"],
};

describe("TF-IDF Recommendation Engine", () => {
  it("generates personalized recommendations ranked with matchScore & explanations", () => {
    const recs = generateRecommendations({
      catalogue: SEED_TITLES,
      profile: adultProfile,
      history: [{ id: "h1", profileId: "p1", titleId: "tears-of-steel", watchedSeconds: 700, durationSeconds: 734, completionPct: 95, completed: true, lastWatchedAt: new Date().toISOString() }],
      ratings: [{ profileId: "p1", titleId: "tears-of-steel", reaction: "like", starRating: 5, updatedAt: new Date().toISOString() }],
      watchlistIds: ["orbital-horizon"],
      limit: 8,
    });
    expect(recs.length).toBe(8);
    expect(recs[0].matchScore).toBeGreaterThanOrEqual(recs[7].matchScore);
    expect(recs.every((r) => r.reason.length > 3)).toBe(true);
  });

  it("strictly excludes disliked content", () => {
    const recs = generateRecommendations({
      catalogue: SEED_TITLES,
      profile: adultProfile,
      history: [],
      ratings: [{ profileId: "p1", titleId: "crimson-echoes", reaction: "dislike", starRating: 1, updatedAt: new Date().toISOString() }],
      watchlistIds: [],
      limit: 25,
    });
    expect(recs.some((r) => r.id === "crimson-echoes")).toBe(false);
  });

  it("strictly filters out mature content for Kids profiles", () => {
    const recs = generateRecommendations({
      catalogue: SEED_TITLES,
      profile: kidsProfile,
      history: [],
      ratings: [],
      watchlistIds: [],
      limit: 25,
    });
    expect(recs.length).toBeGreaterThan(0);
    expect(recs.every((r) => isKidsSafeRating(r.ageRating))).toBe(true);
    expect(recs.some((r) => r.ageRating === "R" || r.ageRating === "TV-14" || r.ageRating === "PG-13")).toBe(false);
  });

  it("computes similar titles using TF-IDF cosine similarity", () => {
    const similar = getSimilarTitles(SEED_TITLES, "tears-of-steel", 5);
    expect(similar.length).toBe(5);
    expect(similar.every((s) => s.id !== "tears-of-steel")).toBe(true);
    expect(similar.some((s) => s.genres.includes("Science Fiction"))).toBe(true);
  });

  it("handles cold-start users gracefully", () => {
    const recs = generateRecommendations({
      catalogue: SEED_TITLES,
      profile: null,
      history: [],
      ratings: [],
      watchlistIds: [],
      limit: 6,
    });
    expect(recs.length).toBe(6);
  });
});
