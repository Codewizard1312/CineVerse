# CineVerse API Reference

Live OpenAPI 3.1 specification is served at `GET /api/openapi`.

Key endpoints:
- `GET /api/health` — runtime mode (`supabase` vs `demo`), catalogue count
- `POST /api/auth/login`, `POST /api/auth/register`, `POST /api/auth/logout`, `GET /api/auth/session`
- `GET/POST /api/profiles`, `PATCH/DELETE /api/profiles/:id`
- `GET /api/titles`, `GET /api/titles/trending`, `GET /api/titles/:id`, `GET /api/titles/:id/episodes`
- `GET /api/search` — fuzzy edit-distance search with suggestions & recent queries
- `GET/POST/DELETE /api/watchlist`, `/api/progress`, `/api/history`
- `GET/POST /api/ratings`, `/api/reports`
- `GET /api/recommendations` & `GET /api/recommendations/metrics`
- `GET /api/analytics/user`
- `GET /api/admin/overview`, `GET/POST /api/admin/content`, `PATCH/DELETE /api/admin/content/:id`, `GET/PATCH /api/admin/users`, `PATCH /api/admin/reports/:id`, `GET /api/admin/export` (all RBAC-enforced `401`/`403`)
