import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email().max(180),
  password: z.string().min(6).max(128),
});

export const registerSchema = z.object({
  fullName: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(180),
  password: z.string().min(8, "Password must be at least 8 characters").max(128),
});

export const profileCreateSchema = z.object({
  displayName: z.string().trim().min(1).max(32),
  avatarColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).default("#E50914"),
  avatarIcon: z.enum(["flame", "sparkles", "film", "smile", "shield", "star"]).default("flame"),
  preferredLanguage: z.string().min(2).max(10).default("en"),
  favoriteGenres: z.array(z.string().max(40)).max(6).default([]),
  isKids: z.boolean().default(false),
  maturityLimit: z.enum(["G", "PG", "TV-G", "TV-Y", "PG-13", "TV-14", "R", "TV-MA"]).default("TV-MA"),
  autoplayNext: z.boolean().default(true),
  autoplayPreviews: z.boolean().default(false),
  subtitleLanguage: z.string().max(10).default("en"),
});

export const profileUpdateSchema = profileCreateSchema.partial();

export const watchlistSchema = z.object({
  titleId: z.string().trim().min(1).max(120),
});

export const progressSchema = z.object({
  titleId: z.string().trim().min(1).max(120),
  episodeId: z.string().max(120).nullable().optional(),
  positionSeconds: z.number().min(0).max(86400),
  durationSeconds: z.number().min(0).max(86400),
});

export const ratingSchema = z.object({
  titleId: z.string().trim().min(1).max(120),
  reaction: z.enum(["like", "dislike"]).nullable().optional(),
  starRating: z.number().int().min(1).max(5).nullable().optional(),
});

export const reportSchema = z.object({
  titleId: z.string().trim().min(1).max(120),
  reason: z.string().trim().min(3).max(80),
  details: z.string().trim().max(500).default(""),
});

export const adminContentSchema = z.object({
  title: z.string().trim().min(1).max(120),
  tagline: z.string().trim().max(180).default(""),
  synopsis: z.string().trim().min(10).max(1200),
  contentType: z.enum(["movie", "tv"]),
  releaseYear: z.number().int().min(1888).max(2100),
  runtimeMinutes: z.number().int().min(1).max(600),
  ageRating: z.enum(["G", "PG", "TV-G", "TV-Y", "PG-13", "TV-14", "R", "TV-MA", "NR"]),
  ratingScore: z.number().min(0).max(10).default(7.5),
  originalLanguage: z.string().min(2).max(10).default("en"),
  languageLabel: z.string().min(2).max(32).default("English"),
  productionCountry: z.string().min(2).max(60).default("International"),
  regionCategory: z.enum(["Hollywood", "Bollywood", "Korean Drama", "Anime", "International", "Open Cinema"]),
  director: z.string().trim().min(1).max(100),
  cast: z.array(z.string().max(80)).default([]),
  genres: z.array(z.string().max(40)).min(1),
  keywords: z.array(z.string().max(40)).default([]),
  backdropUrl: z.string().min(1).max(500),
  posterUrl: z.string().min(1).max(500).optional(),
  availabilityType: z.enum(["full_stream", "open_license", "trailer_only"]).default("trailer_only"),
  isFeatured: z.boolean().default(false),
  isTrending: z.boolean().default(false),
  isPublished: z.boolean().default(true),
  streamUrl: z.string().max(500).optional(),
  streamType: z.enum(["hls", "mp4"]).optional(),
});

export const roleUpdateSchema = z.object({
  accountId: z.string().min(1),
  role: z.enum(["user", "admin"]),
});

export const reportStatusSchema = z.object({
  status: z.enum(["open", "reviewing", "resolved", "dismissed"]),
});
