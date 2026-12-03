# ADR-009: Serwist for the service worker

- Status: Accepted
- Date: 2026-12-03

## Context

The survivor app must remain usable offline, including after reloads in airplane mode. Workbox is no longer the preferred maintained option for new Next.js service-worker integrations.

## Decision

Use Serwist to implement the production service worker and offline caching strategy.

## Consequences

The app can precache the shell and assets required for offline use. The service worker must avoid sensitive cache names and must be tested carefully because stale caches or incorrect fallback behavior can affect both safety and availability.
