# Agent Notes

## Repository workflow

- Active implementation branch: `dev`.
- Package manager: pnpm `11.29.0` (pinned in the root `packageManager` field).
- Node.js: 24.x (`.nvmrc` contains `24`).
- Treat `dev` as the active integration branch unless the team changes the branch strategy.

## Common commands

- Install dependencies: `pnpm install`
- Start development server: `pnpm dev`
- Lint: `pnpm lint`
- Typecheck: `pnpm typecheck`
- Unit tests: `pnpm test`
- Check translation catalogs: `pnpm i18n:check` (strict native-review gate: `pnpm i18n:check -- --strict`)
- Production build: `pnpm build`
- Format everything: `pnpm format`
- Check formatting: `pnpm format:check`
- Apply local database migrations: `pnpm db:migrate`
- Seed local database: `pnpm db:seed`
- Generate offline resource snapshot: `pnpm db:snapshot`
- Export AI-service JSON schemas: `pnpm --filter @bruh/contracts schema:export`

## Next.js 16 caution

This repo uses Next.js `16.5.0`. Do not rely on older Next.js conventions. Before changing Next.js app behavior, read the relevant documentation bundled at `apps/web/node_modules/next/dist/docs/`.

- `next-env.d.ts` is generated and intentionally ignored by git.
- The web typecheck script runs `next typegen && tsc --noEmit` so route types exist before TypeScript runs.
- Turbopack is the default bundler. Tailwind is wired through `@tailwindcss/turbopack` in `apps/web/next.config.ts`.

## Current bootstrap state

Phase 1 monorepo bootstrap is implemented and verified. Phases 2–5 have substantial local implementation in progress; see `STATUS.md` for the collaborator-facing implementation status and external review/hardware blockers.
