# Implementation Status

Last updated: 2026-12-04

## Current branch

- `dev`

## Current phase

- Phase 1 — Monorepo bootstrap & tooling: **complete**
- Phase 2 — Repo rules & GitHub configuration: **in progress**
  - Repository documentation and committed GitHub configuration files: **complete locally**
  - GitHub-side branch protection, labels, and project board: **pending administrator setup**
- Phase 3 — Design tokens, themes, fonts, and component library: **in progress**
- Phase 4 — Internationalization foundation: **in progress**
  - Technical catalog, validation, and locale-switching implementation: **complete locally**
  - Native-speaker translation review and glossary/content rules: **pending**
- Phase 5 — Contracts, crypto skeleton, and Postgres/Prisma data foundation: **in progress**
  - Contracts, crypto implementation, schema, migrations, seed, and offline snapshot: **complete locally**
  - Low-end Android crypto performance spike: **pending hardware verification**
- Phase 6 — Environment validation and Docker deployment foundation: **in progress**
  - Environment schema/example, standalone output, health endpoint, Dockerfiles, Compose files, and HTTPS documentation: **complete locally**
  - Full Compose services, migrations, seed, and internal health checks: **verified locally**; exact host port `:3000` remains untested because another local process occupies it
- Phase 7 — CI pipeline: **in progress**
  - GitHub Actions workflow for web, AI, and Docker validation: **implemented locally**
  - Required-check branch protection and first live GitHub Actions run: **pending GitHub execution/administrator setup**

## Deferred Phase 2 follow-ups

These items are intentionally deferred and are not blocking Phase 3, but they must be completed before broad parallel collaboration or final Phase 2 sign-off:

- Apply GitHub branch protection rules using `docs/github-setup.md`.
- Create the GitHub module/priority/cross-cutting labels.
- Create and populate the GitHub Project board.
- Confirm team roles and replace the temporary `@Ankiyon-et` CODEOWNERS fallback.
- Confirm or revise the pending/working-default decisions in `docs/adr/000-decisions.md`.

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

### Phase 3 design system foundation

- Semantic light/dark design tokens added in `packages/ui/src/styles/globals.css` and mapped into Tailwind v4.
- Reduced-motion handling, base typography, Ethiopic language font rules, and the `.tap` touch-target utility added.
- Self-hosted Noto Sans and Noto Sans Ethiopic `.woff2` fonts added under `apps/web/src/app/fonts/` and loaded with `next/font/local`; the SIL Open Font License text is committed beside them.
- `next-themes` added with a neutral `bn-theme` storage key, system default, light/dark/system support, and viewport theme colors.
- Initial `@bruh/ui` primitive library added: button, input, textarea, label, select, checkbox, radio group, switch, card, badge, skeleton, separator, progress, tabs, dialog, sheet, drawer, scroll area, tooltip, toast/Sonner, and form/React Hook Form integration.
- Initial composite component library added: `PinPad`, `QuickExitButton`, `PageHeader`, `IconAction`, `ResourceCard`, `EmptyState`, `ListItem`, `StepDots`, `ConfirmDialog`, `LanguageSwitcher`, and `ThemeToggle`.
- Lucide icons are re-exported through `packages/ui/src/icons.ts`.
- Development-only kitchen-sink page added at `/dev/ui`; production renders it as not found.
- `docs/design-system.md` created with tokens, typography, component usage, do/don't rules, trauma-informed rules, and remaining gaps.
- Unit tests added for representative design-system components, including dialog and accessible form validation wiring.
- Mobile-viewport kitchen-sink screenshots added in `docs/screenshots/phase3/` for light and dark themes.

### Phase 4 internationalization foundation

- Namespace catalogs added for `en`, `am`, and `om` across `common`, `disguise`, `access`, `exit`, `vault`, `export`, `triage`, `allies`, `safetyPlan`, `assistant`, `settings`, and `partner`.
- `@bruh/i18n` now exports `LOCALES`, `DEFAULT_LOCALE`, `LOCALE_LABELS`, neutral storage constants, `isLocale`, `getMessages`, and a type-safe `Messages` shape declared through the next-intl app configuration augmentation.
- `packages/i18n/scripts/check.ts` validates catalog structure, missing/extra keys, empty values, and ICU placeholder alignment; `messages/_review.json` entries are warnings normally and errors in `--strict` mode.
- `next-intl` added to the web app and wired through `apps/web/src/i18n/request.ts` and `createNextIntlPlugin` in `apps/web/next.config.ts`.
- Server request configuration reads the neutral `NEXT_LOCALE` cookie and falls back to Amharic.
- Client-side `LocaleProvider` added at `apps/web/src/i18n/LocaleProvider.tsx`; it uses the statically bundled catalogs, switches language through React state without navigation or reload, preserves client state, updates `<html lang>`, uses `Africa/Addis_Ababa`, detects `navigator.languages` on first run, and persists explicit choices under `bn-lang` plus `NEXT_LOCALE`.
- The shared `LanguageSwitcher` is wired to the real locale provider on the home page, `/settings`, and `/dev/ui`; theme labels are localized through a web-specific `ThemeToggle` wrapper.
- A minimal `/settings` page demonstrates localized language and theme controls.
- `docs/i18n.md` added with catalog conventions, runtime behavior, validation, review workflow, and safety constraints.
- Unit tests added for catalog alignment/placeholders, checker pass/failure/strict behavior, first-run detection, persistence, `<html lang>` updates, and instant switching without URL changes.

### Phase 5 contracts, crypto, and data foundation

- Locked-shape zod contracts added for locale/localized strings, encrypted vault envelopes, incident payloads, directory resources, assistant requests/responses, transcription responses, and encrypted referrals.
- JSON Schema exports generated for the Python AI service in `services/ai/schemas/`.
- `@bruh/crypto` now implements Web Crypto helpers for random bytes, base64/hex, SHA-256, PBKDF2 KEK derivation, DEK generation/wrapping, JSON/blob encryption, chain hashing/verification, and ECDH/HKDF organization referral encryption.
- `packages/crypto/README.md` documents the hash-chain limitation and required target-device performance spike.
- Prisma 7.10.1, `@prisma/client`, `@prisma/adapter-pg`, `pg`, `dotenv`, and `yaml` added to `@bruh/db`.
- Prisma schema added for resources, resource translations, knowledge snippets with `vector(384)`, organizations, partner users, referrals, and audit logs.
- Initial migration, resource-services migration, timestamp migrations, and pgvector HNSW index migration created and applied against PostgreSQL 17.
- Prisma client singleton, seed script, YAML loading, and offline resource snapshot script added.
- Example resource and knowledge YAML files added; `pnpm db:snapshot` writes `apps/web/public/data/resources.json`.
- Database verification succeeded on PostgreSQL 17: 5 migrations applied, 1 resource seeded, 3 resource translations inserted, and 1 knowledge snippet inserted. Resource service lists and audit timestamps are persisted.

## Verification results

These commands are currently passing:

- `pnpm peers check`
- `pnpm lint`
- `pnpm typecheck`
- `pnpm test`
- `pnpm build`
- `pnpm format:check`
- `pnpm i18n:check`
- `pnpm db:migrate`
- `pnpm db:seed`
- `pnpm db:snapshot`
- `pnpm --filter @bruh/contracts schema:export`

The production build completed successfully with Next.js `16.5.0` and Turbopack.

The dev server was started successfully on port `3101`; the home page and development kitchen sink returned HTTP `200`.

## Implementation notes

- The shadcn monorepo generator was too slow to download on the current network, so the roadmap's fallback path was used: the monorepo structure was created manually.
- The first app screen is only a neutral foundation placeholder. It is not yet the real disguise interface or survivor-facing product UI.
- The `am` and `om` catalogs contain machine-assisted draft translations. They are structurally complete but are not approved content; 98 keys are listed in `packages/i18n/messages/_review.json`, so strict i18n checking intentionally fails until native-speaker review is complete.
- TypeScript was pinned to `5.9.3` because the current Next.js/typescript-eslint toolchain does not yet accept TypeScript 7 as a peer dependency.
- ESLint was pinned to `9.39.5` because several required ESLint plugins do not yet accept ESLint 10 as a peer dependency.
- Prettier was pinned to `3.10.1` instead of the same-day `3.10.2` release to respect release-age safety practices.
- `next-env.d.ts` is generated and intentionally ignored by git, following the Next.js 16 recommendation.
- Playwright's Chromium browser binary has not been downloaded yet because the network is very slow. The Playwright package and smoke test are present; browser installation can still be done later with `pnpm --filter web exec playwright install chromium`. Phase 3 screenshots and runtime smoke checks used the installed Microsoft Edge browser through Playwright's Edge channel instead.
- The GitHub CLI is not installed in the current environment, so GitHub-side repository settings were documented but not applied.
- The shadcn generator was not used because the initial download was too slow. The Phase 3 primitives were implemented manually in `@bruh/ui` in shadcn style, with Radix/Vaul/Sonner/React Hook Form used where appropriate.
- The development kitchen sink returned HTTP `200` at `/dev/ui`; the production server returned HTTP `200` for `/` and HTTP `404` for `/dev/ui` as intended.
- The standalone web Docker image builds successfully and returned HTTP `200` from `/api/health` with PostgreSQL reachable. The AI placeholder image also builds successfully. Full Compose orchestration was verified: PostgreSQL became healthy, migrations exited successfully, seed data was inserted, the AI placeholder became healthy, and the web container returned `{ status: "ok", db: "ok", ai: "ok" }` internally. Host port `:3000` could not be bound in this environment because another local process already occupies it.
- The CI workflow intentionally includes `dev` as well as `main` because `dev` is currently the active integration branch. The Playwright e2e job remains deferred to Phase 10 as the roadmap specifies.

## Not started yet

- GitHub-side Phase 2 administrator tasks:
  - branch protection rules
  - GitHub labels
  - GitHub Project board and module issues
  - marking the CI `web` check as required after the workflow has run
- Team confirmation of the pending/working-default values in `docs/adr/000-decisions.md`
- Replacement of the temporary `@Ankiyon-et` CODEOWNERS fallback with real team role owners
- Remaining Phase 3 sign-off tasks:
  - native-speaker review of the Amharic and Afaan Oromoo sample copy
  - final UI/UX owner review and token lock
- Phase 4 content completion:
  - native-speaker review of all `am` and `om` draft translations
  - removal of reviewed entries from `packages/i18n/messages/_review.json`
  - `docs/i18n-glossary.md` from Phase 0
  - final enforcement of the Phase 4 content rules
- Low-end Android crypto performance spike and ADR measurement record
- Full AI retrieval/transcription service implementation
- PWA/service worker setup
- Module skeletons for survivor features
- Phase 9 feature modules

## Next steps

1. Finish the remaining Phase 3 sign-off tasks listed above before treating tokens as locked.
2. Run the low-end Android crypto performance spike and record measurements in an ADR.
3. Complete native-speaker review of the Phase 4 `am` and `om` draft translations; `pnpm i18n:check -- --strict` currently fails as intended because drafts remain.
4. Re-run `docker compose --profile full up --build` on a machine where host port `3000` is free to verify the exact documented host binding.
5. Install the Playwright Chromium browser when network speed permits so the committed Playwright smoke test can run with its default browser.
6. Apply the deferred GitHub settings in `docs/github-setup.md` with a repository administrator account, including the required CI check.
7. Confirm team roles and replace the temporary CODEOWNERS fallback.
8. Confirm or revise the pending/working-default decisions in `docs/adr/000-decisions.md`.

## Notes for collaborators

This repository is being implemented on the `dev` branch first. The roadmap originally describes PRs into `main`; for now, treat `dev` as the active integration branch unless the team decides otherwise.
