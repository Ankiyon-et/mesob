# ADR-005: next-intl without locale routing

- Status: Accepted
- Date: 2026-12-03

## Context

The survivor app needs instant English, Amharic, and Afaan Oromoo switching without losing state or creating locale-specific URLs that reveal usage patterns.

## Decision

Use `next-intl` without locale routing. Bundle all three survivor-app catalogs client-side so language switching is instant and offline-capable.

## Consequences

Language switching preserves in-memory UI state and avoids sensitive or identifying URL changes. The trade-off is a larger initial client payload, so catalogs must stay organized by namespace and unnecessary copy must be avoided.
