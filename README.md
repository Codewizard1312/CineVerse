<p align="center">
  <img src="docs/screenshots/github-banner.png" alt="CineVerse — Intelligent OTT Streaming Platform" width="100%" />
</p>

<h1 align="center">CineVerse</h1>
<p align="center"><strong>Your World. Your Stories. Your Screen.</strong></p>
<p align="center">
  An independent, production-grade Netflix-inspired OTT streaming platform with adaptive HLS playback, multi-profile personalization, a TF-IDF + Cosine + MMR recommendation engine, viewing analytics, and an RBAC-protected admin console.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16.5-black?logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/TypeScript-Strict-3178C6?logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-38BDF8?logo=tailwindcss" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/HLS.js-Adaptive_Streaming-E50914" alt="HLS.js" />
  <img src="https://img.shields.io/badge/Supabase-PostgreSQL_%2B_RLS-3ECF8E?logo=supabase" alt="Supabase" />
  <img src="https://img.shields.io/badge/Vitest_%2B_Playwright-Tested-10B981" alt="Tested" />
  <img src="https://img.shields.io/badge/License-MIT-yellow" alt="MIT License" />
</p>

> **Educational Portfolio Notice:** CineVerse is an independent educational portfolio project created by **Ayush Bhushan** and is **not affiliated with, endorsed by, or connected to Netflix, Inc.** Full-length playback uses exclusively **openly licensed Blender Foundation CC BY films** and verified public HLS/MP4 test streams. Commercial titles are clearly marked `Trailer / Preview Only`.

---

## Live Deployment
- **Production URL:** _Updated upon Vercel deployment verification_
- **OpenAPI 3.1 Spec:** `/api/openapi`
- **Repository:** https://github.com/Codewizard1312/CineVerse

---

## Application Screenshots

| Desktop Homepage | Catalogue & Top 10 Rows |
|---|---|
| ![Desktop Homepage](docs/screenshots/desktop-homepage.png) | ![Catalogue Rows](docs/screenshots/catalogue-rows.png) |

| Movie Details | Adaptive HLS Video Player |
|---|---|
| ![Movie Details](docs/screenshots/movie-details.png) | ![Video Player](docs/screenshots/video-player.png) |

| Personalized Recommendations & Evaluation | User Viewing Analytics |
|---|---|
| ![Recommendations](docs/screenshots/recommendations.png) | ![User Analytics](docs/screenshots/user-analytics.png) |

| Profile Selection | RBAC Admin Console | Mobile Homepage (390px) |
|---|---|---|
| ![Profiles](docs/screenshots/profiles.png) | ![Admin Dashboard](docs/screenshots/admin-dashboard.png) | ![Mobile Homepage](docs/screenshots/mobile-homepage.png) |

---

## Key Features
- **Cinematic Reference-Inspired UI:** `#080808` canvas, bold crimson `#E50914` accents, edge-to-edge hero banner with trailer preview/mute toggle, 18 curated horizontal gallery rows, Top 10 outlined numerals, skeleton loaders, glassmorphic overlays, and reduced-motion accessibility.
- **Adaptive Video Streaming Engine (`HLS.js` + HTML5):** Real multi-bitrate `.m3u8` HLS and MP4 playback, quality selector, speed controls (0.75x–2x), WebVTT subtitles (English/Hindi), Picture-in-Picture, Fullscreen, keyboard shortcuts (`Space`, `K`, `←/→`, `M`, `C`, `F`), automatic resume from saved position, error recovery with fallback stream, and periodic progress persistence.
- **Genuine TF-IDF + Cosine + MMR Recommendation Engine:** Weighted content vectorization over genres, keywords, director, cast, region, language, and synopsis. Combines cosine similarity, recency decay, watch completion %, likes/ratings, language preference, and Maximal Marginal Relevance (MMR) diversity reranking with explainable reason tags. Excludes disliked items and enforces strict Kids Mode filtering.
- **Multi-Profile & Kids Mode:** Up to 5 profiles per account with independent watchlists, watch history, ratings, preferences, and strict maturity gating (`G`, `PG`, `TV-G`, `TV-Y` only; unclassified `NR` excluded).
- **Instant Fuzzy Search:** Debounced typo-tolerant search (Levenshtein edit distance) across titles, actors, directors, genres, and languages with recent/popular chips and multi-facet filtering.
- **Personal Viewing Analytics & Enterprise Admin Console:** Interactive Recharts dashboards (14-day viewing trends, genre/language breakdown, completion rate, search trends), content CRUD, featured banner toggles, report moderation queue, audit trail, and CSV-injection-safe export.
- **Security Hardening:** HMAC-SHA256 signed `HttpOnly` session cookies, `scrypt` salted password hashing, strict server-side RBAC (`401`/`403` on `/api/admin/*`), 21-table PostgreSQL schema with Row-Level Security (`supabase/migrations/`), CSP + HSTS headers, rate limiting, Zod validation, and open-redirect sanitization.

---

## System Architecture

```mermaid
flowchart LR
  U[Browser / PWA] --> N[Next.js 16 App Router]
  N --> SC[Server Components]
  N --> API[Route Handlers /api/*]
  API --> AUTH[HMAC Session / Supabase Auth]
  API --> REC[TF-IDF + Cosine + MMR Engine]
  API --> DB[(PostgreSQL + RLS / Demo Store)]
  API --> TMDB[TMDB Server Proxy]
  U --> HLS[HLS.js Adaptive Video Engine]
  HLS --> CDN[Open-License Video CDNs]
```

See [docs/architecture/ARCHITECTURE.md](docs/architecture/ARCHITECTURE.md) and [docs/api/API.md](docs/api/API.md).

---

## Database Schema (21 Tables — PostgreSQL + RLS)
Version-controlled SQL migrations live in `supabase/migrations/`:
- `0001_initial_schema.sql` — `accounts`, `user_roles`, `profiles` (max-5 trigger), `genres`, `titles` (trigram search index), `title_genres`, `seasons`, `episodes`, `media_assets`, `playback_sources`, `watch_history`, `playback_progress`, `watchlists`, `user_ratings`, `user_preferences`, `recommendation_cache`, `notifications`, `search_history`, `content_reports`, `analytics_events`, `admin_audit_logs`.
- `0002_rls_policies.sql` — Row-Level Security enabled on all 21 tables with `is_admin()` and `owns_profile()` security-definer helpers.
- `seed.sql` — Genres and open-license film seed records.

---

## Recommendation Engine Evaluation (Reproducible)
Run `npm run eval:recs` (`python recommendation-engine/evaluation/evaluate.py`). Results below are computed directly via `scikit-learn` TF-IDF + Cosine Similarity over the actual CineVerse catalogue using a **clearly labelled synthetic persona-driven benchmark** (120 simulated users, 32 items, 959 interactions, leave-40%-out split, seed=42 — *not* production user telemetry):

| Model | P@5 | R@5 | NDCG@5 | P@10 | R@10 | NDCG@10 | Coverage |
|---|---|---|---|---|---|---|---|
| Random Baseline | 0.1200 | 0.1625 | 0.1382 | 0.1158 | 0.3167 | 0.2109 | 100.0% |
| Popularity Prior | 0.1283 | 0.1833 | 0.1536 | 0.1300 | 0.3611 | 0.2408 | 43.8% |
| TF-IDF + Cosine | 0.2117 | 0.2924 | 0.2627 | 0.1892 | 0.5292 | 0.3751 | 100.0% |
| **Hybrid TF-IDF + MMR (Prod)** | **0.1983** | **0.2750** | **0.2634** | **0.1900** | **0.5347** | **0.3865** | **100.0%** |

> **Honest Trade-Off:** Pure TF-IDF + Cosine achieves slightly higher Precision@5 (`0.2117`), while Hybrid TF-IDF + MMR achieves the strongest overall Recall@10 (`0.5347`) and NDCG@10 (`0.3865`) with **100% catalogue coverage** (vs. `43.8%` for Popularity Prior).

---

## Tech Stack
- **Frontend:** Next.js 16 (App Router), React 19, TypeScript (strict), Tailwind CSS v4, Lucide Icons, Zustand, TanStack Query, Recharts
- **Video:** HTML5 Video + HLS.js + WebVTT
- **Backend & Security:** Next.js Route Handlers, Zod, HMAC-SHA256 cookies, scrypt, rate limiting, CSP/HSTS
- **Database & Auth:** Supabase PostgreSQL + Auth + RLS (graceful Demo Mode when env vars unset)
- **ML Evaluation:** Python 3.14, NumPy, scikit-learn
- **Testing & CI:** Vitest, Testing Library, Playwright, GitHub Actions

---

## Local Setup

```bash
git clone https://github.com/Codewizard1312/CineVerse.git
cd CineVerse
npm ci
cp .env.example .env.local   # Optional: leave blank for Demo Mode
npm run dev
```

### Demo Credentials (Demo Mode Only)
- **Standard User:** `demo@cineverse.app` / `CineVerse2026!`
- **Administrator:** `admin@cineverse.app` / `AdminVerse2026!`

### Validation Commands
```bash
npm run lint
npm run typecheck
npm run test
npm run build
npm run test:e2e
npm run eval:recs
```

---

## Known Limitations & Free-Tier Notes
- Supabase free tier allows up to **2 active projects** per organization. Existing projects were intentionally untouched; when Supabase credentials are not supplied, CineVerse operates transparently in **Demo Mode** (state held in process memory per server instance).
- Demo analytics charts and evaluation benchmark explicitly label synthetic demonstration events.
- Commercial feature films are **not** streamed; trailer-only entries play short licensed preview clips.

## Attribution & License
- **Open Movies:** *Tears of Steel*, *Sintel*, *Big Buck Bunny*, *Elephants Dream*, *Cosmos Laundromat*, *Spring* — © Blender Foundation (Creative Commons Attribution).
- **Test Streams:** Mux, Unified Streaming, Apple HLS Examples, W3C Media, MDN CC0.
- **Photography:** Wikimedia Commons CC-licensed photography.
- **TMDB Notice:** Supports server-side TMDB API integration; this project is not endorsed or certified by TMDB.
- **License:** [MIT](LICENSE)

## Author
**Ayush Bhushan**
- GitHub: [@Codewizard1312](https://github.com/Codewizard1312)
- LinkedIn: [linkedin.com/in/ayush-bhushan-408174320](https://www.linkedin.com/in/ayush-bhushan-408174320/)
