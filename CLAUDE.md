# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Personal time-tracking app ("DL Cons Time Tracker"): Next.js 16 (App Router) + React 19 + Tailwind CSS 4 + Zod on a Supabase (Postgres) backend. It is an installable PWA, deployed on Vercel, and every route except `/login` and `/offline` requires a Supabase session (single user, email + password).

Data model: `clients` → `projects` → `time_entries`, plus a single-row `app_settings` table (calendar colors, billable threshold, work days, extra holidays; defaults in `src/lib/settings-defaults.ts`). Revenue is derived, not stored, and computed in `src/lib/data/summaries.ts`: hourly projects use `(client daily_rate / 8) * hours` (`src/lib/data/revenue.ts`); `projects.billing_type` `fixed_budget` accrues `flat_amount / budget_hours` per billable hour up to the budget, `fixed_monthly` books `flat_amount` once per month, on the date of the project's last billable entry that month. Postgres `numeric` can arrive as a string, so use `toNumber`.

## Commands

```bash
npm run dev     # next dev --turbopack
npm run build
npm run lint    # eslint
npx tsc --noEmit
```

There is no test suite. Schema changes live in `supabase/migrations/NNN_*.sql` and must be applied manually in Supabase (there is no migration runner in the repo).

Env: copy `.env.example` → `.env.local` (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`).

## Architecture

Layered, with a consistent flow for every entity (clients, projects, time-entries, summaries, import-export):

1. **`src/app/(app)/*/page.tsx`**: RSC pages fetch data via `src/lib/data/*` and pass it to client components in `src/components/*`.
2. **`src/actions/*.ts`**: Server Actions (`"use server"`). Each one validates input with `parseActionInput(zodSchema, input)` (`src/lib/validation/*`), creates a server Supabase client, calls the repository, and on success calls `revalidateAppData()`.
3. **`src/lib/data/*.ts`**: repository layer taking a Supabase client; returns `ActionResult<T>` (`{ok:true,data} | {ok:false,error}` from `src/lib/types/actions.ts`) rather than throwing. Postgres errors are mapped in `postgrest-error.ts`.
4. **Client refresh**: after a mutation, client components call `router.refresh()` and `dispatchAppDataRefresh()` (`src/lib/app-events.ts`) so client-fetched dashboard summaries refetch.

Other notes:
- Auth: root `middleware.ts` → `src/lib/supabase/middleware.ts` refreshes the session and redirects signed-out requests to `/login` (public paths are listed in `PUBLIC_PATHS` there). Sign-in/out are Server Actions in `src/actions/auth.ts`; there is no sign-up, the user is created in the Supabase dashboard. RLS allows only the `authenticated` role (`supabase/migrations/004_auth_policies.sql`). Use `src/lib/supabase/server.ts` in actions/RSC and `client.ts` in the browser.
- PWA: `src/app/manifest.ts`, icons in `public/`, and a hand-written `public/sw.js` registered in production only by `src/components/pwa/register-service-worker.tsx`. It caches build assets and the `/offline` page, never pages or data. `manifest.webmanifest` and `sw.js` are excluded from the middleware matcher so they load without a session.
- Path alias `@/*` → `src/*`.
- UI is custom (no component library): primitives in `src/components/ui/`, mobile bottom nav + desktop top nav in `src/components/layout/`. Tables have separate mobile card (`md:hidden`) and desktop layouts.
- Only `Active` projects are offered in the quick-add bar; new entries inherit the project's `default_billable`.
- Calendar (`/calendar`): `src/components/calendar/*`; day type (workday/weekend/holiday, Italian holidays computed in `src/lib/holidays.ts`) and threshold state come from `src/lib/calendar-days.ts`. The day side panel reuses `EntryCard`/`useEntryEdit` from `src/components/time/entry-edit.tsx`, shared with the time-entries table.
- Overlays: `Sheet` (right drawer on desktop, bottom sheet on mobile) and `useToast()` (`toast`, promise-based `confirm`) from `src/components/ui/`; use them instead of `alert`/`confirm`.
- CSV import/export: `src/lib/csv*.ts`, `src/lib/validation/csv-import.ts`, `src/actions/import-export.ts`.
