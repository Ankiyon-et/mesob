# ADR-001: pnpm workspaces + Turborepo monorepo

- Status: Accepted
- Date: 2026-12-03

## Context

The project has one web app, shared TypeScript packages, data folders, and an optional Python AI service. Parallel module work needs clear ownership boundaries, shared tooling, and cacheable verification tasks.

## Decision

Use pnpm workspaces with Turborepo for the TypeScript/JavaScript monorepo. Internal packages use the `@bruh` npm scope.

## Consequences

Workspace dependencies and task orchestration become consistent across the app and shared packages. Turborepo caching speeds up repeated checks. The team must keep package boundaries and `turbo.json` task inputs accurate as the repository grows.
