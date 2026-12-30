export type UserRole = "guest" | "user" | "admin";
export type ContentType = "movie" | "tv";
export type AgeRating = "G" | "PG" | "TV-G" | "TV-Y" | "PG-13" | "TV-14" | "R" | "TV-MA" | "NR";
export type AvailabilityType = "full_stream" | "open_license" | "trailer_only";
export type RegionCategory =
  | "Hollywood"
  | "Bollywood"
  | "Korean Drama"
  | "Anime"
  | "International"
  | "Open Cinema";

export interface PlaybackSource {
  id: string;
  sourceType: "hls" | "mp4" | "youtube_trailer";
  url: string;
  qualityLabel: string;
  subtitleUrl?: string;
  subtitleLabel?: string;
  isFullFeature: boolean;
  licenseNote: string;
}

export interface Episode {
  id: string;
  seasonNumber: number;
  episodeNumber: number;
  name: string;
  overview: string;
  durationMinutes: number;
  thumbnailUrl: string;
  airDate: string;
  playbackSource: PlaybackSource;
}

export interface Season {
  seasonNumber: number;
  name: string;
  overview: string;
  episodes: Episode[];
}

export interface Genre {
  slug: string;
  name: string;
  description: string;
  isKidsSafe: boolean;
}

export interface TitleItem {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  synopsis: string;
  contentType: ContentType;
  releaseYear: number;
  releaseDate: string;
  runtimeMinutes: number;
  ageRating: AgeRating;
  ratingScore: number;
  popularityScore: number;
  originalLanguage: string;
  languageLabel: string;
  productionCountry: string;
  regionCategory: RegionCategory;
  director: string;
  cast: string[];
  genres: string[];
  keywords: string[];
  backdropUrl: string;
  posterUrl: string;
  accentColor: string;
  availabilityType: AvailabilityType;
  licenseAttribution: string;
  dataSource: "blender_open" | "public_domain" | "demo_catalogue" | "tmdb";
  isFeatured: boolean;
  isTrending: boolean;
  isRecentlyAdded?: boolean;
  isCriticallyAcclaimed?: boolean;
  top10Rank?: number | null;
  isPublished: boolean;
  playbackSources: PlaybackSource[];
  seasons?: Season[];
}

export interface RecommendedTitle extends TitleItem {
  matchScore: number; // 0..100
  reason: string;
  signals: {
    contentSimilarity: number;
    genreAffinity: number;
    languageBoost: number;
    popularityPrior: number;
  };
}

export interface ViewingProfile {
  id: string;
  accountId: string;
  displayName: string;
  avatarColor: string;
  avatarInitial: string;
  avatarIcon: "flame" | "sparkles" | "film" | "smile" | "shield" | "star";
  preferredLanguage: string;
  favoriteGenres: string[];
  isKids: boolean;
  maturityLimit: AgeRating;
  autoplayNext: boolean;
  autoplayPreviews: boolean;
  subtitleLanguage: string;
  createdAt: string;
}

export interface AuthSession {
  userId: string;
  email: string;
  fullName: string;
  role: UserRole;
  mode: "demo" | "supabase";
  activeProfileId: string;
  isAuthenticated: boolean;
}

export interface ProgressEntry {
  profileId: string;
  titleId: string;
  episodeId?: string | null;
  positionSeconds: number;
  durationSeconds: number;
  progressPct: number;
  updatedAt: string;
}

export interface WatchHistoryEntry {
  id: string;
  profileId: string;
  titleId: string;
  episodeId?: string | null;
  watchedSeconds: number;
  durationSeconds: number;
  completionPct: number;
  completed: boolean;
  lastWatchedAt: string;
}

export interface UserRatingEntry {
  profileId: string;
  titleId: string;
  reaction?: "like" | "dislike" | null;
  starRating?: number | null;
  updatedAt: string;
}

export interface NotificationItem {
  id: string;
  profileId?: string | null;
  title: string;
  body: string;
  category: "new_content" | "new_episode" | "watchlist" | "recommendation" | "announcement";
  targetUrl?: string;
  isRead: boolean;
  createdAt: string;
}

export interface ContentReport {
  id: string;
  profileId: string | null;
  titleId: string;
  reason: string;
  details: string;
  status: "open" | "reviewing" | "resolved" | "dismissed";
  createdAt: string;
}

export interface AnalyticsEvent {
  id: string;
  accountId?: string | null;
  profileId?: string | null;
  titleId?: string | null;
  eventType:
    | "page_view"
    | "playback_start"
    | "playback_complete"
    | "playback_error"
    | "search"
    | "watchlist_add"
    | "watchlist_remove"
    | "rating"
    | "recommendation_click";
  metadata?: Record<string, string | number | boolean>;
  isSynthetic: boolean;
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  actorEmail: string;
  action: string;
  resourceType: string;
  resourceId: string;
  summary: string;
  createdAt: string;
}

export interface EvaluationMetrics {
  generatedAt: string;
  datasetNote: string;
  numUsers: number;
  numItems: number;
  numInteractions: number;
  models: {
    name: string;
    precisionAt5: number;
    recallAt5: number;
    ndcgAt5: number;
    precisionAt10: number;
    recallAt10: number;
    ndcgAt10: number;
    coverage: number;
  }[];
}
