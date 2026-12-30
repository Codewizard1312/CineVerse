# Security Policy — CineVerse

## Reporting a Vulnerability
If you discover a security vulnerability in CineVerse, please open a private security advisory on GitHub at https://github.com/Codewizard1312/CineVerse/security/advisories or contact the author directly. Do not disclose active exploits publicly.

## Security Controls Implemented
- **Signed HttpOnly Session Cookies**: HMAC-SHA256 signed tokens with `timingSafeEqual` verification, `HttpOnly`, `SameSite=Lax`, and `Secure` in production.
- **Password Hashing**: `crypto.scryptSync` with random per-user 16-byte salts.
- **Server-Side RBAC**: All `/api/admin/*` endpoints strictly require verified server-side `admin` role (`401`/`403` otherwise). Client metadata can never escalate privileges.
- **Database Row-Level Security**: All 21 PostgreSQL tables in `supabase/migrations/0002_rls_policies.sql` enable RLS with owner-scoped profile checks and `is_admin()`.
- **HTTP Security Headers**: Content-Security-Policy, HSTS, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `Permissions-Policy`.
- **Safe Redirects & CSV Export**: Open-redirect sanitization and CSV formula-injection neutralization (`escapeCsvCell`).
- **Validation & Rate Limiting**: Zod request schema validation and per-IP sliding-window rate limits on auth routes.
- **Zero Piracy / Zero Secrets**: No commercial media redistribution, no committed `.env` files or API keys.
