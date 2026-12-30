# CineVerse System Architecture

## High-Level Architecture
```mermaid
flowchart LR
  U[Browser / PWA] --> N[Next.js 16 App Router]
  N --> SC[Server Components]
  N --> API[Route Handlers /api/*]
  API --> AUTH[HMAC Session / Supabase Auth]
  API --> REC[TF-IDF + Cosine + MMR Engine]
  API --> DB[(PostgreSQL + RLS / Demo Store)]
  API --> TMDB[TMDB Proxy Cache]
  U --> HLS[HLS.js Adaptive Video Engine]
  HLS --> CDN[Open-License Video CDNs]
```

## Database ER Summary (21 Tables in `supabase/migrations/0001_initial_schema.sql`)
- Identity & RBAC: `accounts`, `user_roles`, `profiles` (max 5 trigger)
- Catalogue: `genres`, `titles`, `title_genres`, `seasons`, `episodes`, `media_assets`, `playback_sources`
- Personalization & History: `watch_history`, `playback_progress`, `watchlists`, `user_ratings`, `user_preferences`, `recommendation_cache`, `search_history`
- Operations & Telemetry: `notifications`, `content_reports`, `analytics_events`, `admin_audit_logs`
