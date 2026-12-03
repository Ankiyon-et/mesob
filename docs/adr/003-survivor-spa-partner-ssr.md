# ADR-003: Single-route survivor SPA and server-rendered partner portal

- Status: Accepted
- Date: 2026-12-03

## Context

Sensitive survivor screens must not create distinguishable browser-history entries or sensitive URLs. The optional partner portal has different privacy constraints and benefits from normal routing.

## Decision

Implement the survivor app as a client-rendered single-route SPA inside a statically served shell. Implement the future partner portal with normal server-rendered Next.js routes.

## Consequences

The survivor app can avoid sensitive URLs and work offline as one history entry, but all survivor navigation must use internal state rather than router APIs. The partner portal can use conventional routing, forms, and server rendering without compromising the survivor app model.
