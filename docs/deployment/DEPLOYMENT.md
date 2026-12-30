# CineVerse Free-Tier Deployment Guide

## 1. Vercel Frontend + API Deployment
- Framework Preset: **Next.js**
- Build Command: `npm run build`
- Env vars (optional): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `TMDB_API_KEY`, `SESSION_SECRET`

## 2. Supabase Free-Tier Setup (Optional Upgrade from Demo Mode)
1. Create or choose an available free-tier Supabase project (respecting the 2 active project limit).
2. Run migrations in order:
   - `supabase/migrations/0001_initial_schema.sql`
   - `supabase/migrations/0002_rls_policies.sql`
3. Grant initial admin role **only** via SQL editor (never from client metadata):
   ```sql
   INSERT INTO public.user_roles (account_id, role)
   VALUES ('<YOUR_AUTH_USER_UUID>', 'admin');
   ```
