# Implementation Status

Last updated: 2026-12-03

## Current branch

- `dev`

## Current phase

- Phase 1 — Monorepo bootstrap & tooling: **complete**
- Phase 2 — Repo rules & GitHub configuration: **in progress**
  - Repository documentation and committed GitHub configuration files: **complete locally**
  - GitHub-side branch protection, labels, and project board: **pending administrator setup**
- Next implementation phase after Phase 2 review/setup: Phase 3 — Design tokens, themes, fonts, and component library

## Completed

### Planning and tracking

- Project specification added: `docs/SPEC.md`
- Development roadmap added: `docs/ROADMAP.md`
- Implementation status tracker created: `STATUS.md`
- Agent/project notes added: `AGENTS.md`

### Local toolchain

- Node.js verified: `v24.21.0`
- Git verified: `2.56.0`
- Docker Compose verified: `v5.6.0`
- pnpm installed and verified: `11.29.0`
  - Note: Corepack could not write into `C:\Program Files\nodejs` without elevated permissions, so pnpm was installed at user level instead.

### Monorepo foundation

- Root monorepo configuration created:
  - `package.json`
  - `pnpm-workspace.yaml`
  - `turbo.json`
- Base repository files created:
  - `.nvmrc`
  - `.editorconfig`
  - `.gitattributes`
  - `.gitignore`
  - `.prettierrc`
  - `.prettierignore`
- Strict shared TypeScript configuration added in `packages/config/tsconfig.base.json`
- Turborepo cache inputs include the root ESLint config and shared TypeScript config.

### Application and workspace packages

- Initial Next.js 16 app created under `apps/web/`
- Tailwind CSS wired for Next.js Turbopack through `@tailwindcss/turbopack`
- Initial placeholder page renders successfully
- Initial workspace packages created and linked:
  - `@bruh/config`
  - `@bruh/ui`
  - `@bruh/contracts`
  - `@bruh/crypto`
  - `@bruh/i18n`
  - `@bruh/db`
- Placeholder directories created:
  - `services/ai/`
  - `data/resources/`
  - `data/knowledge/`
  - `docs/adr/`
  - `docker/`

### Code quality and testing setup

- ESLint flat config created using Next.js 16 native config imports
- Prettier configured
- Commitlint configured with the roadmap's commit scopes
- Husky hook files created:
  - pre-commit: `lint-staged`
  - commit-msg: `commitlint`
  - pre-push: `pnpm typecheck`
- Vitest unit tests added for the initial packages and placeholder page
- Playwright smoke test file added
- Commit message validation verified:
  - `wip` is rejected
  - `chore(repo): test hooks` is accepted

### Phase 2 repository configuration

- `README.md` created with prerequisites, quick start, scripts, folder map, and documentation links.
- `CONTRIBUTING.md` created with branch workflow, commit rules, PR expectations, Definition of Done, ownership, UI/i18n, and security/privacy rules.
- `.github/CODEOWNERS` created with a temporary `@Ankiyon-et` ownership fallback pending real role assignments.
- `.github/pull_request_template.md` created from the roadmap's PR checklist.
- `.github/ISSUE_TEMPLATE/feature.md` and `.github/ISSUE_TEMPLATE/bug.md` created.
- `docs/github-setup.md` created as the administrator checklist for branch protection, labels, and the project board.
- `docs/adr/000-decisions.md` created with safe working defaults and clearly marked pending decisions.
- `docs/adr/001` through `docs/adr/011` ADR stubs created for SPEC §6.2 decisions.
- Phase 2 file tasks checked off in `docs/ROADMAP.md`.

## Verification results

These commands are currently passing:

- `pnpm peers check`
- `pnpm lint`
- `pnpm typecheck`
- `pnpm test`
- `pnpm build`
- `pnpm format:check`

The production build completed successfully with Next.js `16.5.0` and Turbopack.

The dev server was also started successfully on port `3100`, and the home page returned HTTP `200`.

## Implementation notes

- The shadcn monorepo generator was too slow to download on the current network, so the roadmap's fallback path was used: the monorepo structure was created manually. shadcn/ui components can still be added during the design-system phase.
- The first app screen is only a neutral foundation placeholder. It is not yet the real disguise interface or survivor-facing product UI.
- The `en`, `am`, and `om` catalogs currently contain placeholder English text so the i18n package structure can be tested. Real translations are still pending.
- TypeScript was pinned to `5.9.3` because the current Next.js/typescript-eslint toolchain does not yet accept TypeScript 7 as a peer dependency.
- ESLint was pinned to `9.39.5` because several required ESLint plugins do not yet accept ESLint 10 as a peer dependency.
- Prettier was pinned to `3.10.1` instead of the same-day `3.10.2` release to respect release-age safety practices.
- `next-env.d.ts` is generated and intentionally ignored by git, following the Next.js 16 recommendation.
- Playwright's Chromium browser binary has not been downloaded yet because the network is very slow. The Playwright package and smoke test are present; browser installation can be done later with `pnpm --filter web exec playwright install chromium`.
- The GitHub CLI is not installed in the current environment, so GitHub-side repository settings were documented but not applied.

## Not started yet

- GitHub-side Phase 2 administrator tasks:
  - branch protection rules
  - GitHub labels
  - GitHub Project board and module issues
- Team confirmation of the pending/working-default values in `docs/adr/000-decisions.md`
- Replacement of the temporary `@Ankiyon-et` CODEOWNERS fallback with real team role owners
- Phase 3 design tokens, themes, fonts, and component library
- Phase 4 real `next-intl` integration and translations
- Phase 5 contracts and crypto domain APIs
- Postgres, Prisma, Docker, and CI setup
- PWA/service worker setup
- Module skeletons for survivor features
- Phase 9 feature modules

## Next steps

1. Apply the GitHub settings in `docs/github-setup.md` with a repository administrator account.
2. Confirm team roles and replace the temporary CODEOWNERS fallback.
3. Confirm or revise the pending/working-default decisions in `docs/adr/000-decisions.md`.
4. Start Phase 3 design tokens and light/dark theme foundation.
5. Install the Playwright Chromium browser when network speed permits.

## Notes for collaborators

This repository is being implemented on the `dev` branch first. The roadmap originally describes PRs into `main`; for now, treat `dev` as the active integration branch unless the team decides otherwise.
