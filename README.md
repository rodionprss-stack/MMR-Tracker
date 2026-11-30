# Dota Tracker — starter project

A dark esports-style Dota 2 match tracker UI built with Next.js, designed for multi-user deployment.

## Current status
- Dashboard UI and responsive styling
- Match history table, MMR chart, manual-entry form UI
- Supabase database schema and RLS policies
- Server-side API route placeholders for auth, Steam linking, and match sync

**Important:** this is a starter scaffold, not a production-ready public service yet. Authentication, verified Steam OpenID, API imports, and data routes must be completed and tested before public launch. The UI shows demo match data until a real account is connected.

## Stack
- Next.js App Router + TypeScript
- Supabase Auth + Postgres
- STRATZ API (primary planned import) / OpenDota (fallback planned)
- Vercel deployment

## Run locally
1. Install Node.js 20+.
2. Copy `.env.example` to `.env.local` and fill in Supabase values.
3. Create a Supabase project and run `supabase/schema.sql` in its SQL Editor.
4. Run `npm install`, then `npm run dev`.
5. Open http://localhost:3000.

## Environment variables
See `.env.example`. Never expose `SUPABASE_SERVICE_ROLE_KEY`, `STRATZ_API_TOKEN`, or other private tokens to client-side code.

## Public launch checklist
- Implement Supabase email + Google auth callbacks.
- Implement Steam OpenID verification server-side and bind the returned SteamID64 to the authenticated user.
- Implement STRATZ GraphQL match import with server-side token and pagination/rate-limit handling.
- Add OpenDota fallback and de-duplicate by match ID.
- Finish CRUD API routes using verified user sessions and RLS.
- Add account deletion, privacy controls, rate limits, error logging, and terms/privacy pages.
- Deploy to Vercel and configure the public URL and OAuth callback URLs.

## Data and privacy
Profiles default to private (`is_public=false`). Users should explicitly opt in to public profiles. Do not store Steam passwords; use Steam OpenID for identity verification.
