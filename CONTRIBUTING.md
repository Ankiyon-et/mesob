# Contributing

This project is safety-sensitive. Every contribution must preserve the survivor-centred privacy, disguise, offline-first, and do-no-harm requirements in [`docs/SPEC.md`](docs/SPEC.md).

## Repository workflow

1. **`main` is sacred:** protected, always deployable, and merged through pull requests only.
2. **`dev` is the active integration branch** during the current bootstrap period. Unless the team changes the branch strategy, branch from `dev` and open pull requests back into `dev`.
3. Use squash merges once the GitHub merge settings are enabled.
4. Never commit directly to `main` or `dev`.
5. Keep branches short-lived and rebase or merge the integration branch regularly.

## Branch names

Use one of these forms:

```text
feat/<module>-<desc>
fix/<module>-<desc>
chore/<area>-<desc>
docs/<desc>
```

Examples:

```text
feat/vault-entry-editor
fix/i18n-missing-om-keys
chore/repo-phase-2-docs
docs/adr-foundation
```

## Commits

Use Conventional Commits with an approved module scope:

```text
feat(vault): add audio attachments
fix(i18n): add missing om keys
chore(repo): configure github templates
docs(docs): record architecture decisions
```

Allowed scopes are enforced by `commitlint.config.mjs`: `repo`, `ui`, `i18n`, `contracts`, `crypto`, `db`, `docker`, `ci`, `pwa`, `disguise`, `access`, `exit`, `vault`, `export`, `triage`, `allies`, `safety-plan`, `assistant`, `ai`, `referral`, `partner`, `settings`, `data`, and `docs`.

## Pull requests

- Keep PRs small: one task per PR, ideally under 400 changed lines.
- Complete `.github/pull_request_template.md`.
- Link the issue being closed.
- Include screenshots or recordings for UI changes.
- Reviewers should run the branch locally when UI behavior changed.
- Reviews should be prompt during parallel work.
- When stuck after a reasonable self-directed timebox, ask in the team chat.

## Definition of Done

Every PR must meet these requirements before merge:

- Acceptance criteria are met and demonstrated.
- `pnpm lint`, `pnpm typecheck`, `pnpm test`, and relevant i18n checks pass locally; CI passes when available.
- No hard-coded user-facing strings are introduced; new copy has `en`, `am`, and `om` keys.
- UI uses `@bruh/ui` components and design tokens only, and is checked in light and dark modes.
- Survivor-facing features work offline unless the specification explicitly requires network access.
- No vault plaintext is persisted, logged, sent, or exposed through analytics.
- Assistant or transcription network use happens only through the disclosed explicit-consent path.
- No `console.log` statements are introduced; use `console.warn` or `console.error` only when justified.
- Imports respect module boundaries.
- No contract-locked file changes unless all required owners approve.
- Documentation is updated when behavior, commands, architecture, or ownership changes.

## Module ownership

Stay inside your assigned module. To change another module, ask its owner or open a PR and request their review. `.github/CODEOWNERS` is the machine-readable source of ownership.

Planned role ownership from the roadmap:

| Area                                         | Primary owner |
| -------------------------------------------- | ------------- |
| Platform, access, vault, export, crypto      | R1            |
| UI, disguise, exit, triage, allies, settings | R2            |
| Assistant, AI service, referral, data models | R3            |
| Verified resource data and content review    | R4            |

Role assignments are temporarily mapped to the repository owner in CODEOWNERS until the team provides real GitHub usernames.

## Contract locks

After the relevant foundation phase, these are **[LOCKED]** and may only change in a dedicated PR with approval from all affected owners:

- `packages/contracts`
- `packages/crypto` public API
- design tokens in `globals.css`
- Prisma schema
- module public `index.ts` APIs

## UI and design rules

1. Use `@bruh/ui` components and semantic design tokens only.
2. No hex/rgb/hsl/oklch literals outside the global token file.
3. No arbitrary Tailwind color values such as `bg-[#…]`.
4. Do not create a new component if an existing `@bruh/ui` component fits.
5. Primary actions use icon plus label; keep one primary action per screen.
6. Interactive targets must be at least 48×48 px.
7. Check every changed screen in light and dark themes.
8. No red except destructive actions.
9. No flashing or auto-playing media.

## Internationalization rules

1. No hard-coded user-facing text.
2. Add or update `en`, `am`, and `om` keys in the same PR.
3. Follow `docs/i18n-glossary.md` once it exists.
4. Do not concatenate translated strings; use complete ICU messages.
5. Mark machine-translated or unreviewed drafts for native-speaker review.
6. Check UI changes in all three languages before requesting review when the i18n foundation exists.

## Security and privacy rules

1. Never store vault plaintext in IndexedDB, local storage, server storage, logs, analytics, or network payloads.
2. Use Web Crypto only; use `crypto.getRandomValues` only for randomness.
3. Do not use `Math.random` in security-sensitive code.
4. No third-party scripts, fonts, CDNs, analytics, or ad SDKs in the survivor app.
5. Survivor modules must never create URLs: no `next/link`, `router.push`, or `history.pushState` in those modules.
6. No secrets in git. Use local environment files and approved secret storage only.
7. Do not weaken security headers, CSP, branch protection, or compliance controls to make a build pass.
8. Treat resource data as safety-critical: unverified phone numbers, organizations, or referral details must not ship.

## Local verification

Run the checks relevant to your change before opening a PR:

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm format:check
```

For UI changes, also run the app and manually verify behavior:

```bash
pnpm dev
```
