# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

OddsLens is a Next.js 16 (App Router) dashboard that aggregates and compares prediction market odds across four platforms: **Polymarket**, **Manifold**, **Kalshi**, and **Metaculus**. Data is fetched from each platform's public API, normalized into a common shape, stored in Supabase (Postgres), and rendered as server components with ISR.

## Commands

```bash
npm run dev      # next dev — local server on :3000
npm run build    # next build
npm start        # serve production build
npm run lint     # eslint (flat config, extends eslint-config-next)
```

There is no test suite configured. TypeScript strict mode is on; `tsc --noEmit` is not wired as a script but `next build` performs type checking.

### Cron / data sync (manual invocation)

Market data is populated by hitting the cron routes. Locally:

```bash
curl http://localhost:3000/api/cron/sync-markets   # fetches all 4 platforms, upserts into `markets` table
curl http://localhost:3000/api/cron/sync-news      # fetches Google News RSS + Reddit (currently NOT persisted)
```

In production Vercel runs `/api/cron/sync-markets` daily (`vercel.json`). If `CRON_SECRET` is set in env, cron requests must include `Authorization: Bearer $CRON_SECRET`.

## Required environment variables

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` — used by server-side writes in cron/API routes (falls back to anon key if absent, but writes will fail under RLS)
- `CRON_SECRET` — optional; when set, cron endpoints require it

## Architecture

### Data flow

```
Platform APIs ──> fetchers/<platform>.ts ──> normalizers/market-normalizer.ts (NormalizedMarket)
                                                         │
                                                         ▼
                               /api/cron/sync-markets  upsert into Supabase `markets`
                                                         │
                                                         ▼
                          Server Components (app/*/page.tsx) read via createServerSupabase()
                                                         │
                                                         ▼
                                           ISR cache (revalidate = 300s)
```

Key layers:

- **`src/lib/fetchers/*`** — one file per platform. Each exports `fetch<Platform>Markets(): Promise<NormalizedMarket[]>`, swallows errors, and returns `[]` on failure so one platform outage doesn't break the sync.
- **`src/lib/normalizers/market-normalizer.ts`** — shape-shifts each platform's raw response into `NormalizedMarket`. Probability is always `0..1`. Kalshi's `(yes_bid + yes_ask) / 2 / 100` and Polymarket's `JSON.parse(outcomePrices)[0]` are the non-obvious transforms.
- **`src/lib/supabase/server.ts`** — `createServerSupabase()` returns a service-role client for server code. `src/lib/supabase/client.ts` is the browser anon client.
- **`src/app/api/cron/sync-markets/route.ts`** — orchestrator. Runs all four fetchers via `Promise.allSettled`, upserts in batches of 50 with `onConflict: 'platform_id,platform_market_id'`, embeds `volume24h` inside `raw_data` (there is no dedicated column).
- **`src/app/api/proxy/[platform]/route.ts`** — generic CORS proxy to upstream APIs for any future client-side fetches. `?path=/markets&foo=bar` becomes `${baseUrl}/markets?foo=bar`.

### Schema (`supabase/migrations/001_initial_schema.sql`)

- `platforms` — seed table with four rows (polymarket, manifold, kalshi, metaculus)
- `unified_events` — cross-platform event hub (title/slug/category/tags). **Not currently populated** — the Home page's "Cross-Platform Comparisons" still uses `demo-data.ts`.
- `markets` — one row per platform market; FK `unified_event_id` is nullable because the matching pipeline doesn't exist yet.
- `price_history` — time series; also not currently populated by any cron.
- `news_items` — schema exists; `/api/cron/sync-news` currently returns fetched items but does NOT insert them (see route's `note: 'Demo mode - data not persisted'`).
- `v_cross_platform_comparison` — Postgres view that joins events + markets for the comparison UI. Consumers expect `platformData` as a JSONB array.

RLS is enabled on all tables with a public read policy; writes require the service role key.

### Rendering model

- App Router with React 19 Server Components by default.
- Home (`src/app/page.tsx`) declares `export const revalidate = 300` — ISR every 5 minutes. It queries Supabase directly (`getStats`, `getTopMarkets`) and falls back to `demo-data.ts` when the DB is empty. The `hasRealData` check gates the "Live Markets" section.
- Pages read through `createServerSupabase()`; client components (`category-tabs-client.tsx`, `probability-chart-client.tsx`) receive data as props rather than fetching.
- `src/hooks/useMarkets.ts` exposes React Query hooks (`useComparisons`, `useMovers`, `useNews`) that still return demo data — placeholders for future client fetching against `/api/markets`.

### Demo-data fallbacks

`src/lib/demo-data.ts` is load-bearing: **event pages, category pages, top-spreads, movers, news, and price charts all read from it**, not Supabase. Only the Home's stats cards and "Live Markets" table use real data today. Keep the demo `eventId`/`slug`/`unifiedEventId` values consistent when editing — `relatedNews` on event pages joins by `unifiedEventId === event.eventId`.

### UI stack

- Tailwind v4 via `@tailwindcss/postcss` (no `tailwind.config.*` — config is inline in `src/app/globals.css`).
- shadcn/ui style `base-nova`, neutral base color, Lucide icons. Config in `components.json`; components live in `src/components/ui/` and must be imported via the `@/components/ui/*` alias.
- Theming: `next-themes` with `defaultTheme="dark"` and `attribute="class"` (set up in `src/lib/providers.tsx`).
- TS path alias: `@/*` → `./src/*`.

### Platform registry

`src/types/market.ts` exports `PLATFORMS` (a `Record<PlatformId, Platform>` with base URLs, CORS flags, rate limits, and brand colors) and `CATEGORIES`. This is the source of truth for platform metadata in the UI; the DB `platforms` table mirrors it but UI code imports from here, not Supabase.

## Conventions

- Never import `@supabase/supabase-js` directly in app code — always go through `src/lib/supabase/{server,client}.ts`.
- New platforms require: a fetcher in `src/lib/fetchers/`, a normalizer function returning `NormalizedMarket`, a `PlatformId` entry in `src/types/market.ts`, a row in the `platforms` table, and registration in `api/cron/sync-markets/route.ts`'s `fetchers` array.
- Probabilities are stored and passed around as floats in `[0,1]`. Format at the edge with `formatPercent(p) = (p * 100).toFixed(1) + '%'` — this helper is duplicated across `page.tsx`, `category/[name]/page.tsx`, `event/[slug]/page.tsx`, and `category-tabs-client.tsx` (not centralized).
- Volumes use `formatVolume` (same duplication). `null` volume is rendered as `-`.
- Cron routes set `export const dynamic = 'force-dynamic'` and `maxDuration = 60` where needed.
- Dynamic route params are `Promise`-wrapped (Next 15+ convention): `{ params }: { params: Promise<{ slug: string }> }` then `const { slug } = await params;`.
