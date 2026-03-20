# Securejung

Securejung is a production-oriented Next.js web app for passive website security reviews. A user enters a public website URL, Securejung inspects non-intrusive browser-facing signals, and the app returns a clean report with prioritized hardening guidance.

## What the app does

- Marketing landing page with premium cyber-themed UI and motion
- Supabase email/password auth and Google OAuth wiring
- Protected dashboard with scan history, score trend, and recommendation queue
- Passive scan workflow with progress states and result preview
- Detailed results page with grouped findings, severity breakdown, fix guidance, bookmarks, and exports
- Scan comparison page for two saved reports
- Supabase-ready schema with row-level security and Secure Vault report storage
- Demo mode fallback when Supabase env vars are not configured

## Safety boundary

Securejung is defensive only.

It does:
- Fetch the user-supplied public URL
- Inspect redirects, HTTPS posture, response headers, visible HTML, mixed content references, visible cookie flags, `robots.txt`, and `/.well-known/security.txt`
- Summarize findings into plain-English remediation steps

It does not:
- Brute force or fuzz inputs
- Probe private systems or hidden infrastructure
- Attempt exploitation or bypasses
- Run destructive or intrusive actions

## Stack

- Next.js 16 App Router
- TypeScript
- Tailwind CSS v4
- Framer Motion
- shadcn-style UI components
- Supabase Auth, Database, and Storage
- Recharts
- Sonner toasts
- jsPDF + CSV export helpers

## Local setup

1. Install dependencies

```bash
npm install
```

2. Create environment variables

```bash
cp .env.example .env.local
```

Fill in:

- `NEXT_PUBLIC_SITE_URL`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (optional for future admin-only jobs)
- `SECURITY_CONTACT_EMAIL` (recommended for `/.well-known/security.txt`)
- `SCAN_RATE_LIMIT_WINDOW_MS`
- `SCAN_RATE_LIMIT_AUTH_LIMIT`
- `SCAN_RATE_LIMIT_DEMO_LIMIT`

3. Create the Supabase schema

- Open your Supabase project SQL editor
- Run [`supabase/schema.sql`](./supabase/schema.sql)

This creates:
- `workspaces`
- `workspace_members`
- `profiles`
- `scans`
- `scan_findings`
- `scan_recommendations`
- `bookmarks`
- `user_settings`
- `scan-reports` storage bucket
- RLS policies for per-user access
- a trigger that creates a profile, workspace, and user settings on sign-up

4. Configure auth providers in Supabase

For email/password:
- Enable Email provider

For Google OAuth:
- Enable Google provider
- Add redirect URL:
  - `http://localhost:3000/auth/callback`
  - your deployed callback URL as needed

For password reset:
- Ensure the site URL and redirect URL allow:
  - `http://localhost:3000/auth/callback?next=/update-password`

5. Start the dev server

```bash
npm run dev
```

## Scripts

```bash
npm run dev
npm run lint
npm run typecheck
npm run build
npm run start
```

## Production hardening included

- App-wide browser security headers via `next.config.ts`
- No open redirect on auth callback or login redirect targets
- Passive scanner rejects local/private/reserved network targets
- Redirects are validated hop by hop before each outbound fetch
- Response bodies are size-capped to avoid oversized fetches
- Scan rate limiting for authenticated and demo traffic
- Protected routes are marked `noindex`
- Health endpoint at `/api/health`
- Public disclosure file at `/.well-known/security.txt`
- Mobile navigation for dashboard, scan, and compare routes

## Production notes

- The scan rate limiter is process-local. It is suitable for a single-instance demo deployment. For multi-instance or multi-region deployments, back this with Redis or another shared store.
- Set `NEXT_PUBLIC_SITE_URL` to the real production origin before deploying so metadata, `robots.txt`, sitemap, and `security.txt` use the correct absolute URLs.
- Review the Content Security Policy in `next.config.ts` if you add third-party scripts, analytics, or embeds.
- Configure your hosting platform to keep secrets in its environment manager rather than committing them to `.env.local`.

## Demo mode

If Supabase env vars are missing, Securejung still runs in demo mode.

Demo mode provides:
- Landing page
- Dashboard with seeded scan data
- Scan UI and passive scan preview
- Results/report UI for seeded data

Demo mode does not persist:
- Authenticated users
- Saved scan history
- Bookmarks
- Secure Vault report snapshots

## Key routes

- `/` landing page
- `/login` login
- `/signup` sign up
- `/reset-password` password reset request
- `/update-password` password update flow
- `/dashboard` protected dashboard
- `/scan` protected scan workflow
- `/results/[scanId]` protected detailed report
- `/compare` protected side-by-side comparison
- `/.well-known/security.txt` public disclosure policy
- `/api/health` liveness endpoint for uptime checks

## Project structure

```text
src/
  app/
    (marketing)/
    (auth)/
    (app)/
    auth/callback/
  components/
    auth/
    dashboard/
    results/
    scan/
    shared/
    ui/
  lib/
    actions/
    data/
    passive-scan/
    supabase/
  types/
```

## Notes for extension

- The scan engine is isolated in `src/lib/passive-scan` so real providers or additional passive checks can be added without rewriting the UI.
- The recommendation layer is deterministic today but structured so a live LLM-backed summarizer can be added later.
- The schema already includes workspace-ready primitives even though the UI currently centers on a personal workspace model.
- The passive network guard lives in `src/lib/passive-scan/network-safety.ts` so outbound safety rules are easy to audit and extend.

## Verification status

These commands were run successfully:

```bash
npm run lint
npm run typecheck
npm run build
```
