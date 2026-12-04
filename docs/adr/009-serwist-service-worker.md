# ADR-009: Serwist for the service worker

- Status: Accepted
- Date: 2026-12-03

## Context

The survivor app must remain usable offline, including after reloads in airplane mode. Workbox is no longer the preferred maintained option for new Next.js service-worker integrations.

## Decision

Use Serwist to implement the production service worker and offline caching strategy.

## Consequences

The app can precache the shell and assets required for offline use. The service worker must avoid sensitive cache names and must be tested carefully because stale caches or incorrect fallback behavior can affect both safety and availability.

## Turbopack integration decision (2026-12-04)

This repository uses Next.js 16, which builds with Turbopack by default. The roadmap required a one-time choice between `@serwist/turbopack` and `next build --webpack`. We use **`@serwist/turbopack`** so the default Turbopack build pipeline stays intact:

- `apps/web/next.config.ts` wraps the config with `withSerwist` from `@serwist/turbopack`.
- `apps/web/src/app/serwist/[path]/route.ts` uses `createSerwistRoute` with `useNativeEsbuild` to bundle `src/app/sw.ts` at build time.
- `apps/web/src/app/layout.tsx` registers the worker through `SerwistProvider` with the service worker disabled in `next dev`; offline behavior must be verified with `pnpm build && pnpm start` or the Docker `full` profile.

Verified precache contents include the app shell and chunks, fonts, `/`, the neutral icons, and `/data/resources.json`, so the disguise shell opens offline. Sensitive API prefixes (`/api/assist`, `/api/transcribe`, `/api/referrals`, `/api/partner`) and `/partner` pages are `NetworkOnly` and are never written to cache storage. Cache names are neutral (`birr-notes`, `public-resources`).
