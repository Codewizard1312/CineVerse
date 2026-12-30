import type {
  RecommendedTitle,
  TitleItem,
  UserRatingEntry,
  ViewingProfile,
  WatchHistoryEntry,
} from "@/types/cineverse";
import { isKidsSafeRating } from "@/lib/utils";

const STOP_WORDS = new Set([
  "a","an","the","and","or","but","in","on","at","to","for","of","with","by",
  "from","as","is","are","was","were","be","been","into","their","his","her",
  "its","who","what","when","where","while","after","before","over","under",
  "across","through","one","two","three","every","this","that","it","has",
  "have","had","out","up","down","back","into","between","about","off","all",
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
}

function buildDocumentTokens(title: TitleItem): string[] {
  const weighted: string[] = [];
  // Weight genres and keywords higher for sharper content affinity
  for (const g of title.genres) {
    const toks = tokenize(g);
    weighted.push(...toks, ...toks, ...toks);
  }
  for (const k of title.keywords) {
    const toks = tokenize(k);
    weighted.push(...toks, ...toks);
  }
  weighted.push(...tokenize(title.regionCategory), ...tokenize(title.languageLabel));
  weighted.push(...tokenize(title.director));
  for (const c of title.cast) weighted.push(...tokenize(c));
  weighted.push(...tokenize(title.title));
  weighted.push(...tokenize(title.synopsis));
  return weighted;
}

type SparseVector = Map<string, number>;

function computeTfIdfVectors(titles: TitleItem[]): Map<string, SparseVector> {
  const docs = new Map<string, string[]>();
  const df = new Map<string, number>();

  for (const t of titles) {
    const tokens = buildDocumentTokens(t);
    docs.set(t.id, tokens);
    const unique = new Set(tokens);
    for (const term of unique) {
      df.set(term, (df.get(term) ?? 0) + 1);
    }
  }

  const N = Math.max(titles.length, 1);
  const vectors = new Map<string, SparseVector>();

  for (const [id, tokens] of docs.entries()) {
    const tf = new Map<string, number>();
    for (const tok of tokens) tf.set(tok, (tf.get(tok) ?? 0) + 1);
    const vec: SparseVector = new Map();
    let normSq = 0;
    for (const [term, count] of tf.entries()) {
      const idf = Math.log((N + 1) / ((df.get(term) ?? 0) + 1)) + 1;
      const w = (1 + Math.log(count)) * idf;
      vec.set(term, w);
      normSq += w * w;
    }
    const norm = Math.sqrt(normSq) || 1;
    for (const [term, w] of vec.entries()) vec.set(term, w / norm);
    vectors.set(id, vec);
  }

  return vectors;
}

function cosineSim(a: SparseVector, b: SparseVector): number {
  const [small, large] = a.size <= b.size ? [a, b] : [b, a];
  let dot = 0;
  for (const [k, v] of small.entries()) {
    const lv = large.get(k);
    if (lv !== undefined) dot += v * lv;
  }
  return dot;
}

function addWeighted(target: SparseVector, source: SparseVector, weight: number): void {
  for (const [k, v] of source.entries()) {
    target.set(k, (target.get(k) ?? 0) + v * weight);
  }
}

function normalizeVec(vec: SparseVector): SparseVector {
  let normSq = 0;
  for (const v of vec.values()) normSq += v * v;
  const norm = Math.sqrt(normSq);
  if (!norm) return vec;
  const out: SparseVector = new Map();
  for (const [k, v] of vec.entries()) out.set(k, v / norm);
  return out;
}

export interface RecommendationWeights {
  contentSimilarity: number;
  genreAffinity: number;
  languageBoost: number;
  popularityPrior: number;
  diversityLambda: number; // 0 = max diversity, 1 = pure relevance
}

export const DEFAULT_WEIGHTS: RecommendationWeights = {
  contentSimilarity: 0.48,
  genreAffinity: 0.24,
  languageBoost: 0.12,
  popularityPrior: 0.16,
  diversityLambda: 0.78,
};

export interface RecommendInput {
  catalogue: TitleItem[];
  profile: ViewingProfile | null;
  history: WatchHistoryEntry[];
  ratings: UserRatingEntry[];
  watchlistIds: string[];
  limit?: number;
  weights?: Partial<RecommendationWeights>;
  excludeWatched?: boolean;
}

export function generateRecommendations(input: RecommendInput): RecommendedTitle[] {
  const w: RecommendationWeights = { ...DEFAULT_WEIGHTS, ...input.weights };
  const limit = input.limit ?? 12;
  const now = Date.now();
  const isKids = Boolean(input.profile?.isKids);

  // Filter eligible titles (published + strict Kids Mode enforcement)
  const published = input.catalogue.filter((t) => t.isPublished && (!isKids || isKidsSafeRating(t.ageRating)));
  if (published.length === 0) return [];

  const titleById = new Map(published.map((t) => [t.id, t]));
  const vectors = computeTfIdfVectors(published);

  const dislikedIds = new Set<string>();
  const likedIds = new Set<string>();
  const watchedIds = new Set<string>();
  const userVec: SparseVector = new Map();
  const genreScore = new Map<string, number>();

  // 1. Favorite genres from profile preferences
  const favGenres = new Set((input.profile?.favoriteGenres ?? []).map((g) => g.toLowerCase()));
  for (const fg of favGenres) genreScore.set(fg, (genreScore.get(fg) ?? 0) + 1.2);

  // 2. Ratings signal
  for (const r of input.ratings) {
    if (r.reaction === "dislike" || (r.starRating !== null && r.starRating !== undefined && r.starRating <= 2)) {
      dislikedIds.add(r.titleId);
      continue;
    }
    const item = titleById.get(r.titleId);
    const vec = vectors.get(r.titleId);
    if (!item || !vec) continue;
    let ratingWeight = 0;
    if (r.reaction === "like") ratingWeight += 1.8;
    if (r.starRating && r.starRating >= 4) ratingWeight += (r.starRating - 2.5) * 0.9;
    if (ratingWeight > 0) {
      likedIds.add(r.titleId);
      addWeighted(userVec, vec, ratingWeight);
      for (const g of item.genres) genreScore.set(g.toLowerCase(), (genreScore.get(g.toLowerCase()) ?? 0) + ratingWeight * 0.7);
    }
  }

  // 3. Watchlist implicit positive signal
  for (const tid of input.watchlistIds) {
    if (dislikedIds.has(tid)) continue;
    const item = titleById.get(tid);
    const vec = vectors.get(tid);
    if (!item || !vec) continue;
    addWeighted(userVec, vec, 1.1);
    for (const g of item.genres) genreScore.set(g.toLowerCase(), (genreScore.get(g.toLowerCase()) ?? 0) + 0.6);
  }

  // 4. Watch history (recency-weighted + completion-weighted)
  let topAnchorTitle: TitleItem | null = null;
  let bestAnchorWeight = 0;
  for (const h of input.history) {
    watchedIds.add(h.titleId);
    if (dislikedIds.has(h.titleId)) continue;
    const item = titleById.get(h.titleId);
    const vec = vectors.get(h.titleId);
    if (!item || !vec) continue;
    const daysAgo = Math.max(0, (now - new Date(h.lastWatchedAt).getTime()) / (1000 * 60 * 60 * 24));
    const recency = Math.exp(-daysAgo / 30); // half-life ~21 days
    const completion = Math.max(0.2, Math.min(1, h.completionPct / 100));
    const weight = 1.6 * recency * completion;
    addWeighted(userVec, vec, weight);
    for (const g of item.genres) genreScore.set(g.toLowerCase(), (genreScore.get(g.toLowerCase()) ?? 0) + weight * 0.8);
    if (weight > bestAnchorWeight) {
      bestAnchorWeight = weight;
      topAnchorTitle = item;
    }
  }

  const normalizedUser = normalizeVec(userVec);
  const hasProfileSignal = normalizedUser.size > 0;
  const maxGenre = Math.max(...Array.from(genreScore.values()), 1);
  const maxPop = Math.max(...published.map((t) => t.popularityScore), 100);
  const prefLang = input.profile?.preferredLanguage ?? "en";

  const scored: { item: TitleItem; raw: number; signals: RecommendedTitle["signals"]; reason: string }[] = [];

  for (const item of published) {
    if (dislikedIds.has(item.id)) continue;
    if (input.excludeWatched && watchedIds.has(item.id)) continue;

    const itemVec = vectors.get(item.id)!;
    const sim = hasProfileSignal ? cosineSim(normalizedUser, itemVec) : 0;

    let gAffinity = 0;
    const matchedGenres: string[] = [];
    for (const g of item.genres) {
      const gs = genreScore.get(g.toLowerCase()) ?? 0;
      if (gs > 0) {
        gAffinity += gs / maxGenre;
        matchedGenres.push(g);
      }
    }
    gAffinity = item.genres.length > 0 ? Math.min(1, gAffinity / Math.sqrt(item.genres.length)) : 0;

    const langBoost = item.originalLanguage === prefLang ? 1 : 0.25;
    const popPrior = item.popularityScore / maxPop;

    const raw = hasProfileSignal
      ? w.contentSimilarity * sim + w.genreAffinity * gAffinity + w.languageBoost * langBoost + w.popularityPrior * popPrior
      : 0.4 * gAffinity + 0.2 * langBoost + 0.4 * popPrior;

    let reason = "Popular on CineVerse";
    if (topAnchorTitle && sim > 0.22 && topAnchorTitle.id !== item.id) {
      reason = `Because you watched ${topAnchorTitle.title}`;
    } else if (likedIds.size > 0 && sim > 0.18) {
      reason = matchedGenres.length ? `Matches your ${matchedGenres[0]} taste` : "Based on your liked titles";
    } else if (matchedGenres.length > 0) {
      reason = `Picked for ${matchedGenres[0]}`;
    } else if (item.originalLanguage === prefLang && hasProfileSignal) {
      reason = `Matches your ${item.languageLabel} preference`;
    } else if (item.availabilityType === "open_license") {
      reason = "Open-license full stream";
    }

    scored.push({
      item,
      raw,
      signals: {
        contentSimilarity: Number(sim.toFixed(3)),
        genreAffinity: Number(gAffinity.toFixed(3)),
        languageBoost: Number(langBoost.toFixed(3)),
        popularityPrior: Number(popPrior.toFixed(3)),
      },
      reason,
    });
  }

  // Sort by raw score before MMR diversity reranking
  scored.sort((a, b) => b.raw - a.raw);

  // MMR (Maximal Marginal Relevance) diversity-aware selection
  const selected: typeof scored = [];
  const pool = [...scored];
  while (selected.length < limit && pool.length > 0) {
    let bestIdx = 0;
    let bestMmr = -Infinity;
    for (let i = 0; i < pool.length; i++) {
      const cand = pool[i];
      const candVec = vectors.get(cand.item.id)!;
      let maxSimToSelected = 0;
      for (const s of selected) {
        const sSim = cosineSim(candVec, vectors.get(s.item.id)!);
        if (sSim > maxSimToSelected) maxSimToSelected = sSim;
      }
      const mmr = w.diversityLambda * cand.raw - (1 - w.diversityLambda) * maxSimToSelected;
      if (mmr > bestMmr) {
        bestMmr = mmr;
        bestIdx = i;
      }
    }
    selected.push(pool.splice(bestIdx, 1)[0]);
  }

  // Scale raw scores to intuitive 68..98 match % range (honest relative ranking score)
  const maxRaw = selected[0]?.raw || 1;
  return selected.map((s) => ({
    ...s.item,
    matchScore: Math.round(Math.min(98, Math.max(62, (s.raw / maxRaw) * 96))),
    reason: s.reason,
    signals: s.signals,
  }));
}

export function getSimilarTitles(
  catalogue: TitleItem[],
  targetId: string,
  limit = 8,
  kidsOnly = false
): RecommendedTitle[] {
  const published = catalogue.filter((t) => t.isPublished && (!kidsOnly || isKidsSafeRating(t.ageRating)));
  const target = published.find((t) => t.id === targetId);
  if (!target) return [];

  const vectors = computeTfIdfVectors(published);
  const targetVec = vectors.get(targetId)!;
  const targetGenres = new Set(target.genres);

  return published
    .filter((t) => t.id !== targetId)
    .map((t) => {
      const sim = cosineSim(targetVec, vectors.get(t.id)!);
      const sharedGenres = t.genres.filter((g) => targetGenres.has(g));
      const gOverlap = sharedGenres.length / Math.max(targetGenres.size, 1);
      const langBoost = t.originalLanguage === target.originalLanguage ? 0.1 : 0;
      const score = 0.65 * sim + 0.25 * gOverlap + langBoost;
      return {
        ...t,
        matchScore: Math.round(Math.min(97, Math.max(60, score * 105 + 48))),
        reason: sharedGenres.length > 0 ? `Shares ${sharedGenres[0]} with ${target.title}` : `Similar style to ${target.title}`,
        signals: {
          contentSimilarity: Number(sim.toFixed(3)),
          genreAffinity: Number(gOverlap.toFixed(3)),
          languageBoost: langBoost,
          popularityPrior: Number((t.popularityScore / 100).toFixed(3)),
        },
      };
    })
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, limit);
}
