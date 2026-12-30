import { SEED_TITLES } from "./catalogue";
import { hashPassword } from "@/lib/auth/session";
import { isKidsSafeRating, slugify } from "@/lib/utils";
import type {
  AnalyticsEvent,
  AuditLogEntry,
  ContentReport,
  NotificationItem,
  ProgressEntry,
  TitleItem,
  UserRatingEntry,
  UserRole,
  ViewingProfile,
  WatchHistoryEntry,
} from "@/types/cineverse";

export interface DemoAccount {
  id: string;
  email: string;
  fullName: string;
  passwordHash: string;
  role: UserRole;
  createdAt: string;
}

export interface StoreState {
  titles: TitleItem[];
  accounts: DemoAccount[];
  profiles: ViewingProfile[];
  watchlists: Map<string, Set<string>>;
  progress: Map<string, ProgressEntry>;
  history: WatchHistoryEntry[];
  ratings: Map<string, UserRatingEntry>;
  notifications: NotificationItem[];
  searchHistory: Map<string, string[]>;
  reports: ContentReport[];
  events: AnalyticsEvent[];
  auditLogs: AuditLogEntry[];
}

function daysAgoIso(days: number, hour = 20): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - days);
  d.setUTCHours(hour, 15, 0, 0);
  return d.toISOString();
}

function createInitialState(): StoreState {
  const demoAccountId = "acc-demo-user";
  const adminAccountId = "acc-demo-admin";

  const accounts: DemoAccount[] = [
    {
      id: demoAccountId,
      email: "demo@cineverse.app",
      fullName: "Ayush Demo",
      passwordHash: hashPassword("CineVerse2026!"),
      role: "user",
      createdAt: daysAgoIso(45),
    },
    {
      id: adminAccountId,
      email: "admin@cineverse.app",
      fullName: "CineVerse Admin",
      passwordHash: hashPassword("AdminVerse2026!"),
      role: "admin",
      createdAt: daysAgoIso(60),
    },
  ];

  const profiles: ViewingProfile[] = [
    {
      id: "profile-main",
      accountId: demoAccountId,
      displayName: "Ayush",
      avatarColor: "#E50914",
      avatarInitial: "A",
      avatarIcon: "flame",
      preferredLanguage: "en",
      favoriteGenres: ["Science Fiction", "Thriller & Mystery", "Documentaries"],
      isKids: false,
      maturityLimit: "TV-MA",
      autoplayNext: true,
      autoplayPreviews: false,
      subtitleLanguage: "en",
      createdAt: daysAgoIso(45),
    },
    {
      id: "profile-cinema",
      accountId: demoAccountId,
      displayName: "Meera",
      avatarColor: "#2563EB",
      avatarInitial: "M",
      avatarIcon: "film",
      preferredLanguage: "hi",
      favoriteGenres: ["Bollywood", "Korean Drama", "Drama"],
      isKids: false,
      maturityLimit: "TV-14",
      autoplayNext: true,
      autoplayPreviews: false,
      subtitleLanguage: "en",
      createdAt: daysAgoIso(30),
    },
    {
      id: "profile-kids",
      accountId: demoAccountId,
      displayName: "Kids",
      avatarColor: "#16A34A",
      avatarInitial: "K",
      avatarIcon: "smile",
      preferredLanguage: "en",
      favoriteGenres: ["Kids & Family", "Fantasy", "Comedies"],
      isKids: true,
      maturityLimit: "G",
      autoplayNext: false,
      autoplayPreviews: false,
      subtitleLanguage: "en",
      createdAt: daysAgoIso(25),
    },
    {
      id: "profile-admin",
      accountId: adminAccountId,
      displayName: "Admin",
      avatarColor: "#DC2626",
      avatarInitial: "C",
      avatarIcon: "shield",
      preferredLanguage: "en",
      favoriteGenres: ["Science Fiction", "Documentaries"],
      isKids: false,
      maturityLimit: "TV-MA",
      autoplayNext: true,
      autoplayPreviews: false,
      subtitleLanguage: "en",
      createdAt: daysAgoIso(60),
    },
  ];

  const watchlists = new Map<string, Set<string>>([
    ["profile-main", new Set(["tears-of-steel", "orbital-horizon", "sintel", "mumbai-monsoon-files", "lanterns-of-kyoto"])],
    ["profile-cinema", new Set(["mumbai-monsoon-files", "seoul-after-rain", "royal-jaipur-lights"])],
    ["profile-kids", new Set(["big-buck-bunny", "spring-awakening", "clouds-above-cappadocia"])],
  ]);

  const progress = new Map<string, ProgressEntry>([
    ["profile-main:tears-of-steel:", {
      profileId: "profile-main", titleId: "tears-of-steel", episodeId: null,
      positionSeconds: 312, durationSeconds: 734, progressPct: 43, updatedAt: daysAgoIso(0, 19),
    }],
    ["profile-main:sintel:", {
      profileId: "profile-main", titleId: "sintel", episodeId: null,
      positionSeconds: 520, durationSeconds: 888, progressPct: 59, updatedAt: daysAgoIso(1, 21),
    }],
    ["profile-main:mumbai-monsoon-files:mm-s1e1", {
      profileId: "profile-main", titleId: "mumbai-monsoon-files", episodeId: "mm-s1e1",
      positionSeconds: 185, durationSeconds: 600, progressPct: 31, updatedAt: daysAgoIso(2, 22),
    }],
    ["profile-kids:big-buck-bunny:", {
      profileId: "profile-kids", titleId: "big-buck-bunny", episodeId: null,
      positionSeconds: 240, durationSeconds: 596, progressPct: 40, updatedAt: daysAgoIso(0, 16),
    }],
  ]);

  const history: WatchHistoryEntry[] = [
    { id: "h-1", profileId: "profile-main", titleId: "tears-of-steel", watchedSeconds: 312, durationSeconds: 734, completionPct: 43, completed: false, lastWatchedAt: daysAgoIso(0, 19) },
    { id: "h-2", profileId: "profile-main", titleId: "cosmos-laundromat", watchedSeconds: 710, durationSeconds: 720, completionPct: 99, completed: true, lastWatchedAt: daysAgoIso(1, 18) },
    { id: "h-3", profileId: "profile-main", titleId: "sintel", watchedSeconds: 520, durationSeconds: 888, completionPct: 59, completed: false, lastWatchedAt: daysAgoIso(1, 21) },
    { id: "h-4", profileId: "profile-main", titleId: "abyss-unmapped", watchedSeconds: 4820, durationSeconds: 4920, completionPct: 98, completed: true, lastWatchedAt: daysAgoIso(3, 20) },
    { id: "h-5", profileId: "profile-main", titleId: "orbital-horizon", watchedSeconds: 6900, durationSeconds: 7080, completionPct: 97, completed: true, lastWatchedAt: daysAgoIso(5, 22) },
    { id: "h-6", profileId: "profile-main", titleId: "mumbai-monsoon-files", episodeId: "mm-s1e1", watchedSeconds: 2400, durationSeconds: 2640, completionPct: 91, completed: true, lastWatchedAt: daysAgoIso(6, 21) },
    { id: "h-7", profileId: "profile-main", titleId: "northern-lights-chronicle", watchedSeconds: 3300, durationSeconds: 3480, completionPct: 95, completed: true, lastWatchedAt: daysAgoIso(9, 20) },
    { id: "h-8", profileId: "profile-main", titleId: "big-buck-bunny", watchedSeconds: 596, durationSeconds: 596, completionPct: 100, completed: true, lastWatchedAt: daysAgoIso(12, 17) },
  ];

  const ratings = new Map<string, UserRatingEntry>([
    ["profile-main:tears-of-steel", { profileId: "profile-main", titleId: "tears-of-steel", reaction: "like", starRating: 5, updatedAt: daysAgoIso(1) }],
    ["profile-main:cosmos-laundromat", { profileId: "profile-main", titleId: "cosmos-laundromat", reaction: "like", starRating: 5, updatedAt: daysAgoIso(2) }],
    ["profile-main:abyss-unmapped", { profileId: "profile-main", titleId: "abyss-unmapped", reaction: "like", starRating: 4, updatedAt: daysAgoIso(4) }],
    ["profile-main:mumbai-monsoon-files", { profileId: "profile-main", titleId: "mumbai-monsoon-files", reaction: "like", starRating: 5, updatedAt: daysAgoIso(6) }],
  ]);

  const notifications: NotificationItem[] = [
    { id: "n-1", profileId: null, title: "Open Cinema Collection Live", body: "Stream Tears of Steel, Big Buck Bunny, and Sintel in adaptive HLS & HD MP4.", category: "new_content", targetUrl: "/watch/tears-of-steel", isRead: false, createdAt: daysAgoIso(0, 12) },
    { id: "n-2", profileId: "profile-main", title: "New Episode: Mumbai Midnight S2E2", body: "Zero Visibility is now ready with adaptive playback demo.", category: "new_episode", targetUrl: "/tv/mumbai-monsoon-files", isRead: false, createdAt: daysAgoIso(1, 14) },
    { id: "n-3", profileId: "profile-main", title: "Fresh Picks For You", body: "Based on your Science Fiction watch history, check out Dunes of Mirage and Orbital Horizon.", category: "recommendation", targetUrl: "/recommendations", isRead: false, createdAt: daysAgoIso(2, 10) },
    { id: "n-4", profileId: null, title: "Demo Portfolio Environment", body: "CineVerse is running in transparent Demo Mode. Configure Supabase keys in .env.local for live Postgres + Auth.", category: "announcement", targetUrl: "/help", isRead: true, createdAt: daysAgoIso(5, 9) },
  ];

  const reports: ContentReport[] = [
    { id: "rep-1", profileId: "profile-main", titleId: "elephants-dream", reason: "Subtitle timing", details: "Sample WebVTT subtitles drift slightly after 00:00:22 on test stream.", status: "open", createdAt: daysAgoIso(2, 15) },
    { id: "rep-2", profileId: "profile-cinema", titleId: "royal-jaipur-lights", reason: "Availability clarity", details: "Confirmed trailer-only badge displays properly on mobile.", status: "resolved", createdAt: daysAgoIso(8, 11) },
  ];

  const auditLogs: AuditLogEntry[] = [
    { id: "al-1", actorEmail: "admin@cineverse.app", action: "PUBLISH_COLLECTION", resourceType: "catalogue", resourceId: "open-cinema-v1", summary: "Published 6 Blender Foundation open-license films with verified HLS/MP4 URLs.", createdAt: daysAgoIso(10, 10) },
    { id: "al-2", actorEmail: "admin@cineverse.app", action: "FEATURE_BANNER", resourceType: "title", resourceId: "tears-of-steel", summary: "Set Tears of Steel as primary hero banner.", createdAt: daysAgoIso(4, 16) },
  ];

  const events: AnalyticsEvent[] = [];
  const sampleTitles = ["tears-of-steel", "sintel", "big-buck-bunny", "mumbai-monsoon-files", "orbital-horizon", "lanterns-of-kyoto", "abyss-unmapped", "crimson-echoes"];
  for (let d = 29; d >= 0; d--) {
    const starts = 3 + ((d * 7) % 6);
    for (let i = 0; i < starts; i++) {
      const tid = sampleTitles[(d + i) % sampleTitles.length];
      events.push({
        id: `ev-s-${d}-${i}`,
        accountId: i % 2 === 0 ? demoAccountId : adminAccountId,
        profileId: i % 3 === 0 ? "profile-main" : i % 3 === 1 ? "profile-cinema" : "profile-kids",
        titleId: tid,
        eventType: "playback_start",
        metadata: { watchMinutes: 12 + ((d + i * 3) % 45) },
        isSynthetic: true,
        createdAt: daysAgoIso(d, 12 + (i % 10)),
      });
      if ((d + i) % 3 !== 0) {
        events.push({
          id: `ev-c-${d}-${i}`,
          accountId: i % 2 === 0 ? demoAccountId : adminAccountId,
          profileId: "profile-main",
          titleId: tid,
          eventType: "playback_complete",
          metadata: { watchMinutes: 15 + ((d + i) % 30) },
          isSynthetic: true,
          createdAt: daysAgoIso(d, 14 + (i % 8)),
        });
      }
    }
    if (d % 4 === 0) {
      events.push({
        id: `ev-q-${d}`,
        profileId: "profile-main",
        eventType: "search",
        metadata: { query: ["sci-fi", "mumbai", "anime", "sintel", "documentary", "korean"][d % 6] },
        isSynthetic: true,
        createdAt: daysAgoIso(d, 19),
      });
    }
    if (d % 9 === 0) {
      events.push({
        id: `ev-r-${d}`,
        profileId: "profile-main",
        titleId: sampleTitles[d % sampleTitles.length],
        eventType: "recommendation_click",
        isSynthetic: true,
        createdAt: daysAgoIso(d, 20),
      });
    }
  }

  return {
    titles: structuredClone(SEED_TITLES),
    accounts,
    profiles,
    watchlists,
    progress,
    history,
    ratings,
    notifications,
    searchHistory: new Map([["profile-main", ["Tears of Steel", "Mumbai", "Sci-Fi"]]]),
    reports,
    events,
    auditLogs,
  };
}

const g = globalThis as typeof globalThis & { __cineverseStore?: StoreState };
export function getStore(): StoreState {
  if (!g.__cineverseStore) {
    g.__cineverseStore = createInitialState();
  }
  return g.__cineverseStore;
}

export function editDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > 3) return 99;
  const dp = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

export interface CatalogueFilter {
  q?: string;
  type?: "movie" | "tv" | "all";
  genre?: string;
  language?: string;
  region?: string;
  year?: number;
  minRating?: number;
  kidsOnly?: boolean;
  includeUnpublished?: boolean;
  sort?: "popularity" | "rating" | "newest" | "title";
  limit?: number;
  offset?: number;
}

export function queryTitles(filter: CatalogueFilter = {}) {
  const store = getStore();
  let items = store.titles.filter((t) => filter.includeUnpublished || t.isPublished);

  if (filter.kidsOnly) {
    items = items.filter((t) => isKidsSafeRating(t.ageRating));
  }
  if (filter.type && filter.type !== "all") {
    items = items.filter((t) => t.contentType === filter.type);
  }
  if (filter.genre) {
    const gLow = filter.genre.toLowerCase();
    items = items.filter((t) =>
      t.genres.some((g) => g.toLowerCase() === gLow || slugify(g) === gLow || g.toLowerCase().includes(gLow))
    );
  }
  if (filter.language) {
    const lLow = filter.language.toLowerCase();
    items = items.filter((t) => t.originalLanguage.toLowerCase() === lLow || t.languageLabel.toLowerCase() === lLow);
  }
  if (filter.region) {
    const rLow = filter.region.toLowerCase();
    items = items.filter((t) => t.regionCategory.toLowerCase() === rLow);
  }
  if (filter.year) {
    items = items.filter((t) => t.releaseYear === filter.year);
  }
  if (filter.minRating !== undefined && filter.minRating > 0) {
    items = items.filter((t) => t.ratingScore >= filter.minRating!);
  }

  if (filter.q && filter.q.trim()) {
    const q = filter.q.trim().toLowerCase();
    const tokens = q.split(/\s+/).filter(Boolean);
    const scored = items
      .map((t) => {
        const hay = [
          t.title, t.synopsis, t.director, t.regionCategory, t.languageLabel,
          ...t.cast, ...t.genres, ...t.keywords,
        ].join(" ").toLowerCase();
        let score = 0;
        if (t.title.toLowerCase().includes(q)) score += 100;
        if (t.title.toLowerCase().startsWith(q)) score += 50;
        for (const tok of tokens) {
          if (hay.includes(tok)) score += 20;
          else if (tok.length >= 4) {
            const words = hay.split(/[^a-z0-9]+/).filter((w) => w.length >= 3);
            if (words.some((w) => editDistance(tok, w) <= (tok.length >= 6 ? 2 : 1))) {
              score += 10;
            }
          }
        }
        return { t, score };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score || b.t.popularityScore - a.t.popularityScore);
    items = scored.map((x) => x.t);
  } else {
    switch (filter.sort) {
      case "rating":
        items = [...items].sort((a, b) => b.ratingScore - a.ratingScore);
        break;
      case "newest":
        items = [...items].sort((a, b) => b.releaseDate.localeCompare(a.releaseDate));
        break;
      case "title":
        items = [...items].sort((a, b) => a.title.localeCompare(b.title));
        break;
      case "popularity":
      default:
        items = [...items].sort((a, b) => b.popularityScore - a.popularityScore);
    }
  }

  const total = items.length;
  const offset = Math.max(0, filter.offset ?? 0);
  const limit = Math.min(100, Math.max(1, filter.limit ?? 50));
  return { items: items.slice(offset, offset + limit), total, offset, limit };
}

export function getActiveProfileOrDefault(accountId: string | null, profileId: string): ViewingProfile {
  const store = getStore();
  if (accountId && accountId !== "guest-demo") {
    const owned = store.profiles.find((p) => p.id === profileId && p.accountId === accountId);
    if (owned) return owned;
    const first = store.profiles.find((p) => p.accountId === accountId);
    if (first) return first;
  }
  return store.profiles.find((p) => p.id === profileId) || store.profiles[0];
}
