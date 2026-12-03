# ADR-002: Next.js App Router with strict TypeScript

- Status: Accepted
- Date: 2026-12-03

## Context

The product needs a survivor-facing PWA, optional API routes, and eventually a partner portal. The team wants one TypeScript web framework and a small production deployment artifact.

## Decision

Use Next.js App Router with strict TypeScript. Production deployment should use Next.js standalone output when the Docker track is implemented.

## Consequences

One framework can serve the survivor app, future API routes, and the partner portal. Strict TypeScript improves contract safety but requires disciplined typing and generated Next.js route types before typechecking.
