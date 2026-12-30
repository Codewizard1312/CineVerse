-- CineVerse PostgreSQL / Supabase Schema Migration
-- Version: 0001_initial_schema
-- Covers all 21 core tables with PKs, FKs, unique constraints, indexes, and timestamps.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- 1. accounts
CREATE TABLE IF NOT EXISTS public.accounts (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT,
  avatar_url TEXT,
  plan_tier TEXT NOT NULL DEFAULT 'free' CHECK (plan_tier IN ('free', 'demo')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. user_roles (NEVER set from client metadata)
CREATE TABLE IF NOT EXISTS public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id UUID NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('guest', 'user', 'admin')),
  granted_by UUID REFERENCES public.accounts(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (account_id, role)
);

-- 3. profiles (max 5 viewing profiles per account)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id UUID NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL CHECK (char_length(display_name) BETWEEN 1 AND 32),
  avatar_url TEXT NOT NULL,
  avatar_color TEXT NOT NULL DEFAULT '#E50914',
  preferred_language TEXT NOT NULL DEFAULT 'en',
  favorite_genres TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  is_kids BOOLEAN NOT NULL DEFAULT FALSE,
  maturity_limit TEXT NOT NULL DEFAULT 'TV-MA' CHECK (maturity_limit IN ('G', 'PG', 'TV-G', 'TV-Y', 'PG-13', 'TV-14', 'R', 'TV-MA')),
  autoplay_next BOOLEAN NOT NULL DEFAULT TRUE,
  autoplay_previews BOOLEAN NOT NULL DEFAULT FALSE,
  subtitle_language TEXT DEFAULT 'en',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_profiles_account ON public.profiles(account_id);

CREATE OR REPLACE FUNCTION public.check_max_profiles()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF (SELECT COUNT(*) FROM public.profiles WHERE account_id = NEW.account_id) >= 5 THEN
    RAISE EXCEPTION 'Maximum of 5 profiles allowed per account';
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS trg_max_profiles ON public.profiles;
CREATE TRIGGER trg_max_profiles BEFORE INSERT ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.check_max_profiles();

-- 4. genres
CREATE TABLE IF NOT EXISTS public.genres (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  is_kids_safe BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. titles
CREATE TABLE IF NOT EXISTS public.titles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  tmdb_id INT UNIQUE,
  title TEXT NOT NULL,
  tagline TEXT,
  synopsis TEXT NOT NULL,
  content_type TEXT NOT NULL CHECK (content_type IN ('movie', 'tv')),
  release_year INT NOT NULL CHECK (release_year BETWEEN 1888 AND 2100),
  release_date DATE,
  runtime_minutes INT CHECK (runtime_minutes IS NULL OR runtime_minutes > 0),
  age_rating TEXT NOT NULL DEFAULT 'PG-13' CHECK (age_rating IN ('G', 'PG', 'TV-G', 'TV-Y', 'PG-13', 'TV-14', 'R', 'TV-MA', 'NR')),
  rating_score NUMERIC(3,1) CHECK (rating_score IS NULL OR (rating_score >= 0 AND rating_score <= 10)),
  popularity_score NUMERIC(10,2) NOT NULL DEFAULT 0,
  original_language TEXT NOT NULL DEFAULT 'en',
  production_country TEXT NOT NULL DEFAULT 'International',
  region_category TEXT NOT NULL DEFAULT 'Hollywood',
  director TEXT,
  cast_members TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  keywords TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  backdrop_url TEXT NOT NULL,
  poster_url TEXT NOT NULL,
  trailer_url TEXT,
  availability_type TEXT NOT NULL DEFAULT 'trailer_only' CHECK (availability_type IN ('full_stream', 'trailer_only', 'open_license')),
  license_attribution TEXT,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_trending BOOLEAN NOT NULL DEFAULT FALSE,
  top_10_rank INT CHECK (top_10_rank IS NULL OR (top_10_rank BETWEEN 1 AND 10)),
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  data_source TEXT NOT NULL DEFAULT 'demo_catalogue' CHECK (data_source IN ('tmdb', 'demo_catalogue', 'blender_open', 'public_domain')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_titles_type_pub ON public.titles(content_type, is_published);
CREATE INDEX IF NOT EXISTS idx_titles_year ON public.titles(release_year DESC);
CREATE INDEX IF NOT EXISTS idx_titles_popularity ON public.titles(popularity_score DESC);
CREATE INDEX IF NOT EXISTS idx_titles_title_trgm ON public.titles USING gin(title gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_titles_region ON public.titles(region_category);

-- 6. title_genres
CREATE TABLE IF NOT EXISTS public.title_genres (
  title_id UUID NOT NULL REFERENCES public.titles(id) ON DELETE CASCADE,
  genre_id UUID NOT NULL REFERENCES public.genres(id) ON DELETE CASCADE,
  PRIMARY KEY (title_id, genre_id)
);
CREATE INDEX IF NOT EXISTS idx_title_genres_genre ON public.title_genres(genre_id);

-- 7. seasons
CREATE TABLE IF NOT EXISTS public.seasons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title_id UUID NOT NULL REFERENCES public.titles(id) ON DELETE CASCADE,
  season_number INT NOT NULL CHECK (season_number >= 1),
  name TEXT NOT NULL,
  overview TEXT,
  poster_url TEXT,
  air_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (title_id, season_number)
);

-- 8. episodes
CREATE TABLE IF NOT EXISTS public.episodes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  season_id UUID NOT NULL REFERENCES public.seasons(id) ON DELETE CASCADE,
  title_id UUID NOT NULL REFERENCES public.titles(id) ON DELETE CASCADE,
  episode_number INT NOT NULL CHECK (episode_number >= 1),
  name TEXT NOT NULL,
  overview TEXT NOT NULL,
  duration_minutes INT NOT NULL CHECK (duration_minutes > 0),
  thumbnail_url TEXT NOT NULL,
  air_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (season_id, episode_number)
);
CREATE INDEX IF NOT EXISTS idx_episodes_title ON public.episodes(title_id);

-- 9. media_assets
CREATE TABLE IF NOT EXISTS public.media_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title_id UUID NOT NULL REFERENCES public.titles(id) ON DELETE CASCADE,
  asset_type TEXT NOT NULL CHECK (asset_type IN ('backdrop', 'poster', 'logo', 'still', 'subtitle')),
  url TEXT NOT NULL,
  language TEXT NOT NULL DEFAULT 'en',
  alt_text TEXT,
  width INT,
  height INT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. playback_sources
CREATE TABLE IF NOT EXISTS public.playback_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title_id UUID NOT NULL REFERENCES public.titles(id) ON DELETE CASCADE,
  episode_id UUID REFERENCES public.episodes(id) ON DELETE CASCADE,
  source_type TEXT NOT NULL CHECK (source_type IN ('hls', 'mp4', 'youtube_trailer', 'vimeo_trailer')),
  url TEXT NOT NULL,
  quality_label TEXT NOT NULL DEFAULT 'Auto',
  subtitle_url TEXT,
  subtitle_label TEXT DEFAULT 'English',
  is_full_feature BOOLEAN NOT NULL DEFAULT FALSE,
  license_note TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_playback_sources_title ON public.playback_sources(title_id);

-- 11. watch_history
CREATE TABLE IF NOT EXISTS public.watch_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title_id UUID NOT NULL REFERENCES public.titles(id) ON DELETE CASCADE,
  episode_id UUID REFERENCES public.episodes(id) ON DELETE SET NULL,
  watched_seconds INT NOT NULL DEFAULT 0 CHECK (watched_seconds >= 0),
  duration_seconds INT NOT NULL DEFAULT 0 CHECK (duration_seconds >= 0),
  completion_pct NUMERIC(5,2) NOT NULL DEFAULT 0 CHECK (completion_pct BETWEEN 0 AND 100),
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  last_watched_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_watch_history_profile ON public.watch_history(profile_id, last_watched_at DESC);

-- 12. playback_progress
CREATE TABLE IF NOT EXISTS public.playback_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title_id UUID NOT NULL REFERENCES public.titles(id) ON DELETE CASCADE,
  episode_id UUID REFERENCES public.episodes(id) ON DELETE CASCADE,
  position_seconds NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (position_seconds >= 0),
  duration_seconds NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (duration_seconds >= 0),
  progress_pct NUMERIC(5,2) NOT NULL DEFAULT 0 CHECK (progress_pct BETWEEN 0 AND 100),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE NULLS NOT DISTINCT (profile_id, title_id, episode_id)
);
CREATE INDEX IF NOT EXISTS idx_progress_profile ON public.playback_progress(profile_id, updated_at DESC);

-- 13. watchlists
CREATE TABLE IF NOT EXISTS public.watchlists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title_id UUID NOT NULL REFERENCES public.titles(id) ON DELETE CASCADE,
  added_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (profile_id, title_id)
);
CREATE INDEX IF NOT EXISTS idx_watchlists_profile ON public.watchlists(profile_id, added_at DESC);

-- 14. user_ratings
CREATE TABLE IF NOT EXISTS public.user_ratings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title_id UUID NOT NULL REFERENCES public.titles(id) ON DELETE CASCADE,
  reaction TEXT CHECK (reaction IN ('like', 'dislike')),
  star_rating INT CHECK (star_rating IS NULL OR (star_rating BETWEEN 1 AND 5)),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (profile_id, title_id)
);

-- 15. user_preferences
CREATE TABLE IF NOT EXISTS public.user_preferences (
  profile_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  preferred_languages TEXT[] NOT NULL DEFAULT ARRAY['en']::TEXT[],
  preferred_genres TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  email_notifications BOOLEAN NOT NULL DEFAULT FALSE,
  new_release_alerts BOOLEAN NOT NULL DEFAULT TRUE,
  recommendation_alerts BOOLEAN NOT NULL DEFAULT TRUE,
  reduced_motion BOOLEAN NOT NULL DEFAULT FALSE,
  default_quality TEXT NOT NULL DEFAULT 'auto',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 16. recommendation_cache
CREATE TABLE IF NOT EXISTS public.recommendation_cache (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title_id UUID NOT NULL REFERENCES public.titles(id) ON DELETE CASCADE,
  score NUMERIC(6,4) NOT NULL,
  reason TEXT NOT NULL,
  algorithm TEXT NOT NULL DEFAULT 'tfidf_hybrid_v1',
  computed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL DEFAULT NOW() + INTERVAL '6 hours',
  UNIQUE (profile_id, title_id, algorithm)
);
CREATE INDEX IF NOT EXISTS idx_rec_cache_profile ON public.recommendation_cache(profile_id, score DESC);

-- 17. notifications
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('new_content', 'new_episode', 'watchlist', 'recommendation', 'announcement')),
  target_url TEXT,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_notifications_profile ON public.notifications(profile_id, is_read, created_at DESC);

-- 18. search_history
CREATE TABLE IF NOT EXISTS public.search_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  query TEXT NOT NULL CHECK (char_length(query) BETWEEN 1 AND 120),
  result_count INT NOT NULL DEFAULT 0,
  searched_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_search_history_profile ON public.search_history(profile_id, searched_at DESC);

-- 19. content_reports
CREATE TABLE IF NOT EXISTS public.content_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  title_id UUID REFERENCES public.titles(id) ON DELETE CASCADE,
  reason TEXT NOT NULL,
  details TEXT,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'reviewing', 'resolved', 'dismissed')),
  reviewed_by UUID REFERENCES public.accounts(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 20. analytics_events
CREATE TABLE IF NOT EXISTS public.analytics_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id UUID REFERENCES public.accounts(id) ON DELETE SET NULL,
  profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  title_id UUID REFERENCES public.titles(id) ON DELETE SET NULL,
  event_type TEXT NOT NULL CHECK (event_type IN ('page_view', 'playback_start', 'playback_complete', 'playback_error', 'search', 'watchlist_add', 'watchlist_remove', 'rating', 'recommendation_click')),
  metadata JSONB NOT NULL DEFAULT '{}'::JSONB,
  is_synthetic BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_analytics_type_time ON public.analytics_events(event_type, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_profile ON public.analytics_events(profile_id, created_at DESC);

-- 21. admin_audit_logs
CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_account_id UUID REFERENCES public.accounts(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id TEXT,
  diff_summary JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_audit_logs_time ON public.admin_audit_logs(created_at DESC);

DO $$
DECLARE tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY['accounts','user_roles','profiles','titles','playback_progress','user_ratings','user_preferences','content_reports']
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON public.%I;', tbl, tbl);
    EXECUTE format('CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();', tbl, tbl);
  END LOOP;
END $$;
