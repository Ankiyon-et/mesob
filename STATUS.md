# Implementation Status

## Phase 10 status (integration, QA & hardening) — in progress

**Done and verified locally (2026-12-04):**

- E2E suite in `apps/web/e2e/` (Playwright): **11/11 tests pass** covering every roadmap 10.2 row —
  no-GBV-words disguise check, full setup/unlock/entry round trip, duress shred, wrong-pin-as-expense,
  language-switch draft preservation (a `LanguageSwitcher` was added to the vault header to make this
  roadmap requirement possible), quick-exit history behaviour, offline reload via service worker,
  assistant offline fallback, and axe scans on disguise/vault/triage.
- E2E job added to `.github/workflows/ci.yml`. CI uses standard Playwright chromium; locally the tests
  were run with `PW_CHANNEL=msedge` because the chromium download is unreliable on the dev machine.
- Real UI bugs found by E2E and fixed: disguise bottom action bar missing background/z-index
  (expense rows intercepted taps); missing in-vault language switcher.
- First-load JS for `/` measured at **131 KB gzipped** (budget: 200 KB). Vault chunks are lazy.
- `grep console.log` clean in survivor modules; `pnpm audit --prod` clean after bumping `yaml` to 2.9.x.
- Threat-model wording on static-JS inspection residual risk added to SPEC.md section 5 (earlier session).

**Blocked on hardware/people (deferred, do not forget):**

- DevTools IndexedDB/network inspection rows of 10.3 need a manual session; back-button and app-switcher
  rows need a real Android phone; Lighthouse + 200% zoom + TalkBack + screenshot sweep (10.4) need manual
  passes; all of 10.5 content review needs R4/native speakers.
- Offline E2E covers the disguise shell and cached resources; vault/triage offline rows are only
  partially automated.

Last updated: 2026-12-04 (2)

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
- Phase 8 — PWA shell, app architecture, security headers, module skeletons: **in progress**
  - Single-route survivor state machine, Dexie schema, Serwist service worker/manifest, security headers, module skeletons, and ESLint boundaries: **complete locally**
  - Phone install + airplane-mode verification over HTTPS: **pending hardware verification**
  - Live CI run/branch protection/board population: **pending GitHub execution/administrator setup**
- Phase 9 — Feature modules: **in progress**
  - 9.1 Disguise shell (expense tracker, seeded expenses, secret trigger): **complete locally**
  - 9.2 Access (dual PIN, duress crypto-shredding, progressive delay, auto-lock, change PIN, decoy): **complete locally**
  - 9.3 Quick Exit (Esc-Esc hotkey + wipe): **complete locally**
  - 9.4 Encrypted vault (repository, chain-verified entries, editor, photo/audio media, integrity badge): **complete locally**
  - 9.5 Export & backup (`hh-backup/v1` encrypted backup with re-wrap-on-import, printable evidence summary): **complete locally**; client-generated PDF report: **not implemented** (printable HTML summary covers the content; `window.print()` can produce a PDF)
  - 9.6 Triage & directory (rules engine, 3-question screens, `/api/resources` with ETag, offline-first hook): **complete locally**; resource data is machine-drafted — **R4 must verify all entries** (only 991/907/EWLA-7711 entries are marked verified; AWSAD and the one-stop center ship in YAML but are hidden until verified); "danger now" shortcut on vault home and Copy-number/coded-SMS actions on result cards: **not implemented**
  - 9.7 Assistant + AI service (FastAPI `/assist` with retrieval-only curated answers, emergency short-circuit, no body logging, offline keyword fallback in client, disclosure consent, `/api/assist` proxy): **complete locally**; pgvector path is implemented but untested without a database (keyword fallback is the tested default); R4 Q&A expansion to 25–40 snippets and evaluation (`services/ai/EVAL.md`): **pending**
  - 9.8 Trusted allies & coded SMS (encrypted contacts, editable localized coded phrases, `sms:` intent): **complete locally** — the app never sends SMS itself; phrase translations are machine-drafted pending R4 review
  - 9.9 Safety plan (5-step guided form, encrypted `safetyPlan` envelope, view/edit/print): **complete locally**; content pending R4 review against GBV guidance
  - 9.10 Settings (language, theme, change PIN, auto-lock 1/2/5 min, backup link, "how to open" help, double-confirm delete-everything): **complete locally**
  - 9.11 E2E referral + partner portal: **core complete locally** — org ECDH crypto (already in `@bruh/crypto` with round-trip test), `POST /api/referrals` stores ciphertext + case code only, `/api/orgs` distributes verified org public keys, survivor flow (pick org → pick entries → exact preview → encrypt in browser → case code), partner auth (scrypt + HMAC httpOnly session cookie), inbox with in-browser decryption and status updates writing `AuditLog`, key generator `scripts/generate-org-key.mjs` producing a passphrase-encrypted key file. **Pending**: demo org seeding requires running `pnpm db:seed` with `DEMO_ORG_PUBLIC_JWK` set; partner onboarding UI (first-run key generation in browser) and partner directory editor: **not implemented**; end-to-end round-trip against a live DB: **untested**
  - 9.12 Voice-to-structured-log: **complete locally** — `/transcribe` with faster-whisper (lazy-loaded, memory-only audio, rule-based date/location/summary extraction), `/api/transcribe` proxy, editor "draft from voice note" button with explicit plaintext disclosure consent, hidden in Afaan Oromoo with an explanation. **Untested end-to-end** (requires ENABLE_TRANSCRIBE=true + faster-whisper install; disabled path is unit-tested)
  - 9.13 Basic-phone fallback: **Telegram bot implemented** (`services/telegram/bot.py` — zero-dependency polling, language → need → verified numbers, no message storage, Compose service `telegram` in the `full` profile). USSD option not taken. **Untested live** (needs TELEGRAM_BOT_TOKEN)
  - 9.14 Extras: Ethiopian calendar conversion (tested against reference dates, shown in disguise) and discreet mode (dim overlay toggle in settings): **complete locally**. Tigrinya localization: **deferred — requires native-speaker translation** (infrastructure supports adding `ti` without code changes beyond catalogs). Pre-recorded triage audio prompts: **deferred — requires native-speaker recordings**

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

### Phase 8 PWA shell, app architecture, security headers, and module skeletons

- `zustand` and `dexie` added to the web app; `apps/web/src/app/page.tsx` now renders `<SurvivorApp />` as the single survivor route.
- Zustand app-state store (no persistence) in `apps/web/src/shared/app-state/store.ts` with `mode`, `screen`, `screenParams`, `unlock()`, `lock()`, `goTo()`, `wipe()`, and unit tests.
- Vault navigation is app-state only: `no-restricted-imports` blocks `next/link` and `next/navigation` inside survivor modules, and vault/setup screens load through `next/dynamic` with `ssr: false` so their code and strings are not in the initial HTML (SPEC FR-01).
- Session keys live in the module-scoped variable in `apps/web/src/modules/access/lib/session.ts` (`getDek`/`setDek`/`clearDek`), outside React state.
- Dexie database `birr-notes` in `apps/web/src/shared/storage/db.ts` with neutral tables `expenses`, `settings`, `records`, `files`; `requestPersistentStorage()` is invoked from the PIN setup flow; unit tests cover the schema with `fake-indexeddb`.
- Serwist service worker via `@serwist/turbopack` (decision recorded in ADR-009): `apps/web/src/app/sw.ts` precaches the app shell, chunks, fonts, icons, `/`, and `/data/resources.json` (31 entries verified in the build); `/api/assist`, `/api/transcribe`, `/api/referrals`, `/api/partner`, and `/partner` are `NetworkOnly`; `/api/resources` uses `StaleWhileRevalidate`; navigations fall back to the cached `/`. The service worker is disabled in `next dev`.
- Neutral PWA manifest (`Birr Notes`, "Simple daily expense notes") with 192/512/maskable icons and neutral layout metadata including `robots: noindex`.
- Security headers on all routes in `next.config.ts`: self-only CSP (pragmatic `'unsafe-inline'` documented in ADR-012), `Referrer-Policy: no-referrer`, `X-Content-Type-Options: nosniff`, restrictive `Permissions-Policy`.
- "Install app" hint in the disguise settings using `beforeinstallprompt`, with iOS instructions fallback.
- Module skeletons for `access`, `vault`, `export`, `triage`, `assistant`, `allies`, `safety-plan`, `referral`, `disguise`, `exit`, `settings` with `components/hooks/lib/store` folders, public `index.ts` APIs, placeholder screens, and READMEs.
- `eslint-plugin-boundaries` configured with `app`/`module`/`shared`/`package` element types: module-to-module imports are allowed only through public `index.ts` APIs, shared-to-module and package-to-app imports are forbidden. Enforcement verified with deliberate-violation probes.
- Shared utilities in `apps/web/src/shared/lib`: `cn`, `useIdleTimer`, `useVisibilityChange`, `formatDate`, `download`.
- i18n catalogs split into shell messages (`common`, `disguise`, `settings` — statically bundled) and private messages (all sensitive namespaces — loaded only inside the vault shell through a dynamic chunk), so no sensitive wording ships in the initial HTML/JS.
- Verified in Microsoft Edge against the production server: zero console errors, zero CSP violations, service worker registers, hidden setup gesture reaches the PIN setup screen, offline reload in airplane-mode simulation renders the disguise, and `/data/resources.json` loads offline.
- Fixed a disguise-attack-surface issue: the hidden setup trigger previously had a screen-reader `aria-label` revealing the gesture; it now announces only the innocuous visible title.
- The `/settings` route was removed; settings are a vault/decoy screen inside the single-route survivor app.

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
- Phone install of the production build over HTTPS and airplane-mode verification on a real device
- Phase 9 feature modules

## Next steps

1. Begin Phase 9 feature modules in roadmap lane order (9.2 Access, 9.4 Vault, 9.5 Export first in lane R1).
2. Install the production build on an Android phone over HTTPS and verify airplane-mode offline launch on real hardware.
3. Finish the remaining Phase 3 sign-off tasks listed above before treating tokens as locked.
4. Run the low-end Android crypto performance spike and record measurements in an ADR.
5. Complete native-speaker review of the Phase 4 `am` and `om` draft translations; `pnpm i18n:check -- --strict` currently fails as intended because drafts remain.
6. Re-run `docker compose --profile full up --build` on a machine where host port `3000` is free to verify the exact documented host binding.
7. Install the Playwright Chromium browser when network speed permits so the committed Playwright smoke test can run with its default browser.
8. Apply the deferred GitHub settings in `docs/github-setup.md` with a repository administrator account, including the required CI check.
9. Confirm team roles and replace the temporary CODEOWNERS fallback.
10. Confirm or revise the pending/working-default decisions in `docs/adr/000-decisions.md`.

## Notes for collaborators

This repository is being implemented on the `dev` branch first. The roadmap originally describes PRs into `main`; for now, treat `dev` as the active integration branch unless the team decides otherwise.
