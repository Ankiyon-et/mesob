# BRUH-Enat 2026 · Track 1 — Development Roadmap (Empty Repo → Final Pitch)

> **Read with:** `docs/SPEC.md` (the _what_). This document is the _how_ and _in what order_.
> **Starting point:** a freshly cloned, empty GitHub repo. Nothing installed, nothing configured.
> **Core stack:** Next.js (App Router, TypeScript) PWA · pnpm + Turborepo · Tailwind v4 + shadcn/ui · next-themes · next-intl (`en`/`am`/`om`) · Dexie · Web Crypto · Serwist. **Optional backend/AI expansion:** PostgreSQL 17 + pgvector · Prisma · Docker Compose · FastAPI.

---

## 0. How to use this document

### 0.1 Conventions

- `- [ ]` = a task. Tick it in the PR that completes it (this file lives in the repo; keep it up to date).
- **Owner tags:** `R1` Tech Lead/Platform · `R2` UI/UX & Frontend · `R3` AI/Data · `R4` Social/Legal & Pitch · `ALL` everyone. With two developers: **Dev A = R1 + R3**, **Dev B = R2**, non-dev teammates = R4.
- **No fixed dates or duration estimates are prescribed.** Use the dependency order and exit criteria; the team decides when to do each phase and how long to spend on it.
- **[LOCKED]** = contract-locked file (needs approval from all module owners to change after the relevant foundation phase).
- Every phase ends in **one or more PRs to `main`**. Never batch two phases in one PR.

### 0.2 Dependency map

| Phase | What                                                                   | Owner    | Depends on                   | Exit gate                                                                                       |
| ----- | ---------------------------------------------------------------------- | -------- | ---------------------------- | ----------------------------------------------------------------------------------------------- |
| 0     | Decisions, governance, accounts, wireframes, data collection           | ALL      | —                            | Decisions table filled                                                                          |
| 1     | Monorepo bootstrap & tooling                                           | R1       | 0                            | `pnpm dev` runs, lint/format/commit hooks work                                                  |
| 2     | Repo rules & GitHub configuration                                      | R1       | 1                            | Branch protection on, CONTRIBUTING merged                                                       |
| 3     | Design system, tokens, light/dark themes, fonts                        | R2       | 1                            | Kitchen-sink page correct in both themes                                                        |
| 4     | i18n foundation (`en`/`am`/`om`)                                       | R2 + R4  | 3                            | Switcher works, key-check in CI                                                                 |
| 5     | Contracts, crypto skeleton, optional Postgres + Prisma data foundation | R1 + R3  | 1–2                          | Contracts frozen; crypto API tested; if backend track is enabled, `db:migrate` + `db:seed` work |
| 6     | Docker & environment                                                   | R1       | 5.3 for the full-stack track | `docker compose up` runs the enabled services                                                   |
| 7     | CI pipeline                                                            | R1       | 1–6 as applicable            | CI green on `main`                                                                              |
| 8     | PWA shell, app state machine, security headers, module skeletons       | R1 + R2  | 1, 3, 4, 5.1–5.2             | Installable, offline shell, all module folders exist                                            |
| 9     | Feature modules (parallel)                                             | ALL      | 8                            | MoSCoW Must list done before enhancements                                                       |
| 10    | Integration, QA, hardening                                             | ALL      | 9                            | Test matrix passes                                                                              |
| 11    | Deployment over HTTPS                                                  | R1       | 8, 10                        | Phone can install the PWA from a public URL                                                     |
| 12    | Demo & submission readiness                                            | ALL      | 10–11                        | Submission package and backup demo ready                                                        |
| 13    | Post-MVP improvements                                                  | ALL      | Stable MVP                   | Should/Could features + polish                                                                  |
| 14    | Pitch preparation & final presentation                                 | R4 + ALL | Stable demo build            | Rehearsed pitch + Q&A                                                                           |

### 0.3 Governance fork — decide this first

Ask the organizers: _"Is it allowed to prepare the repository, boilerplate, design system, and static datasets before the official build period? May code change between any initial code freeze and the final pitch?"_

|            | **Track A — preparation allowed**         | **Track B — no code before the official build period**                                                                                                                                                                                                                                                              |
| ---------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Phases 1–8 | Complete them before feature work begins. | Prepare _non-code_ assets only (docs, wireframes, translations, verified data, glossary). Rehearse the foundation once in a throwaway repo if the rules allow practice, then delete it. When coding is permitted, run the Appendix G bootstrap while the rest of the team finalizes design, data, and translations. |
| Scope      | Core Must scope first, then Should items. | Core Must scope only until it is stable; Should items move to post-MVP work if rules allow.                                                                                                                                                                                                                         |

---

## Phase 0 — Pre-flight: decisions, accounts, research · ALL

### 0.A Team & decisions

- [ ] `ALL` Confirm team size is **3–5 members** (hackathon rule) and register the team leader.
- [ ] `ALL` Assign roles R1–R4 (§0.1) and write names into the table in §0.D.
- [ ] `ALL` Lock the **brand name** (neutral internal codename; the disguise app has its own name, e.g. "Birr Notes").
- [ ] `R2` Lock the **disguise concept**. Recommended: _Daily Expense Tracker_ with numeric keypad (PIN entry looks natural). Alternatives: Ethiopian calendar/fasting log, recipe book.
- [ ] `ALL` Lock the **unlock gesture**: type PIN in the amount keypad → long-press "Save" (≥ 1 s).
- [ ] `ALL` Lock the **first-run setup gesture** (e.g., tap the app logo 5 times in Settings → About).
- [ ] `ALL` Lock **Quick Exit target URL** (e.g., `https://www.google.com` or a popular Ethiopian news site).
- [ ] `ALL` Ask organizers the governance questions in §0.3 → choose **Track A or B**.
- [ ] `ALL` Read `docs/SPEC.md` end-to-end; raise disagreements before implementation begins.

### 0.B Accounts & machines

- [ ] `R1` GitHub repo created, all teammates added as collaborators with **Write** access.
- [ ] `ALL` Install on every dev laptop: **Git**, **Node 24 LTS** (via `nvm`/`fnm`), **Docker Desktop** (or Docker Engine + Compose v2), **VS Code** (or editor of choice) + extensions: ESLint, Prettier, Tailwind CSS IntelliSense, Prisma, i18n Ally, Python, Docker.
- [ ] `ALL` Verify: `node -v` (v24.x), `corepack --version`, `docker compose version`, `git --version`.
- [ ] `R1` Pick deployment target with HTTPS (any one): a VPS with Docker + Caddy, Render/Railway/Fly.io (Docker deploy), or a Cloudflare Tunnel from a laptop. Create the account now.
- [ ] `R3` Python 3.12 + `uv` (or pip/venv) installed, if building the AI service.
- [ ] `R3` (C4 only) Africa's Talking sandbox account **or** Telegram bot token from @BotFather.
- [ ] `ALL` If the backend/full-docker track is enabled, pre-pull heavy Docker images in advance because venue Wi-Fi is unreliable: `docker pull node:24-alpine pgvector/pgvector:pg17 python:3.12-slim`.

### 0.C Research & content (non-code, allowed in both tracks)

- [ ] `R4` Collect verified resources (Police 991, ambulance, EWLA, AWSAD, one-stop centers, psychosocial services) for **Addis Ababa + Oromia + national**. For each: name in en/am/om, phones, hours, region, services, free?, source, verifier, date. **Call or confirm from an official source; unverified = not shipped.**
- [ ] `R4` Write `docs/i18n-glossary.md` draft: 40–60 sensitive terms in en/am/om (survivor, violence, safe, help, report, evidence, shelter, legal aid, counselling, consent, emergency, trusted person…). Get native-speaker review for **am** and **om**.
- [ ] `R4` Write 25–40 assistant Q&A snippets (e.g., "Where can I get free legal help?", "What happens if I go to the police?") in en, then translate to am/om. Each links to resource IDs.
- [ ] `R4` Write 20 test questions per language for assistant evaluation.
- [ ] `R2` Low-fidelity wireframes (paper/Figma/Excalidraw) for: disguise home, disguise add-expense keypad, PIN setup, vault list, entry editor, triage (3 screens + results), assistant, settings, Quick Exit placement, decoy vault.
- [ ] `R2` Pick the palette direction (calm/warm, low saturation) and test both themes for contrast (WCAG AA).
- [ ] `R4` Draft the short demo pitch and final-pitch outline plus the survivor persona ("Hiwot, 27, shares a phone with her husband…").
- [ ] `ALL` Attend the relevant organizer onboarding, team-matching, and pitch-preparation sessions.

### 0.D Decisions table (fill in and commit to `docs/adr/000-decisions.md` in Phase 2)

| Decision                        | Value                                                |
| ------------------------------- | ---------------------------------------------------- |
| Team members & roles            | R1: ___ · R2: ___ · R3: ___ · R4: ___                |
| Governance track                | A / B                                                |
| Brand name / disguise name      | ___ / ___                                            |
| Disguise concept                | Expense tracker                                      |
| Unlock gesture / setup gesture  | ___ / ___                                            |
| Quick Exit URL                  | ___                                                  |
| Deploy target + domain          | ___                                                  |
| npm scope                       | `@bruh`                                              |
| Default locale on first run     | device language if en/am/om, else `am`               |
| Node / pnpm / Postgres versions | 24 LTS / pinned via `packageManager` / 17 + pgvector |

**Exit criteria:** decisions table complete; governance track chosen; every laptop passes the tool checks; resource data collection started.

---

## Phase 1 — Monorepo bootstrap & tooling · R1

> Goal: a Turborepo + pnpm monorepo with a Next.js app and a shared UI package, strict TypeScript, ESLint, Prettier, commit hooks. Everything later plugs into this.

### 1.1 Clone & base files

- [ ] `git clone <repo> bruh-enat && cd bruh-enat`
- [ ] Create `.nvmrc` → `24`
- [ ] Create `.editorconfig`:
  ```ini
  root = true
  [*]
  charset = utf-8
  end_of_line = lf
  indent_style = space
  indent_size = 2
  insert_final_newline = true
  trim_trailing_whitespace = true
  [*.py]
  indent_size = 4
  ```
- [ ] Create `.gitattributes` → `* text=auto eol=lf` (prevents Windows/Mac line-ending fights).
- [ ] Create `.gitignore` (Node, Next, Turbo, env, Python, OS):
  ```gitignore
  node_modules/
  .next/
  out/
  dist/
  .turbo/
  coverage/
  *.log
  .env
  .env.*
  !.env.example
  __pycache__/
  .venv/
  *.pyc
  .DS_Store
  playwright-report/
  test-results/
  ```
- [ ] `corepack enable` (pnpm comes from Corepack; bundled with Node 24).

### 1.2 Generate the monorepo (recommended: shadcn monorepo template)

- [ ] Run `pnpm dlx shadcn@latest init` in the repo root and choose the **Next.js (Monorepo)** template. This generates a Turborepo with `apps/web` (Next.js + Tailwind v4) and `packages/ui` (shadcn components + `globals.css`) already wired together.
  - _If the template is unavailable:_ `pnpm dlx create-turbo@latest . --package-manager pnpm`, then `pnpm create next-app@latest apps/web --ts --tailwind --eslint --app --src-dir --import-alias "@/*"` and `pnpm dlx shadcn@latest init` inside `apps/web`, then move components into `packages/ui` (see Phase 3).
- [ ] If the generator created files in a sub-folder, move them to the repo root so the root contains `apps/`, `packages/`, `package.json`, `pnpm-workspace.yaml`, `turbo.json`.
- [ ] Rename the workspace scope to **`@bruh/*`** everywhere (template uses `@workspace/*`): `package.json` names, imports, `tsconfig` paths, `components.json` aliases. Do it **once, now**. Never mix scopes.
- [ ] Root `package.json` — set `"name": "bruh-enat"`, `"private": true`, `"packageManager": "pnpm@<version that corepack installed>"`, `"engines": { "node": ">=24 <25" }`.
- [ ] `pnpm-workspace.yaml`:
  ```yaml
  packages:
    - 'apps/*'
    - 'packages/*'
  ```
- [ ] Remove demo/boilerplate pages and assets (Next.js logos, sample content).
- [ ] `pnpm install` → `pnpm dev` → open `http://localhost:3000` → page renders.
- [ ] Commit: `chore: bootstrap turborepo with next.js app and ui package`.

### 1.3 Create the remaining workspace packages (empty but wired)

- [ ] `packages/config` — shared `tsconfig.base.json`, `eslint` config, `prettier` config (the template may already provide `eslint-config` and `typescript-config` packages — keep them, rename to `@bruh/eslint-config`, `@bruh/typescript-config`).
- [ ] `packages/contracts` — `package.json` (`"name": "@bruh/contracts"`, `"exports": { ".": "./src/index.ts" }`), `src/index.ts`, dependency `zod`.
- [ ] `packages/crypto` — `@bruh/crypto`, `src/index.ts`, no runtime deps; dev dep `vitest`.
- [ ] `packages/i18n` — `@bruh/i18n`, `messages/{en,am,om}/common.json`, `src/index.ts`.
- [ ] `packages/db` — `@bruh/db` (filled in Phase 5).
- [ ] `services/ai/` — empty folder with `README.md` (filled in Phase 9.7). _Not_ a pnpm workspace (Python).
- [ ] `data/resources/`, `data/knowledge/`, `docs/adr/`, `docker/` folders with a `.gitkeep` or README.
- [ ] Add each internal package to `apps/web/package.json` as `"@bruh/<name>": "workspace:*"`; add them to `transpilePackages` in `next.config.ts`.

### 1.4 TypeScript (strict, shared)

- [ ] `tsconfig.base.json` in `packages/config` (or `typescript-config`):
  ```json
  {
    "compilerOptions": {
      "target": "ES2022",
      "lib": ["dom", "dom.iterable", "ES2022"],
      "module": "ESNext",
      "moduleResolution": "Bundler",
      "strict": true,
      "noUncheckedIndexedAccess": true,
      "noImplicitOverride": true,
      "exactOptionalPropertyTypes": false,
      "forceConsistentCasingInFileNames": true,
      "isolatedModules": true,
      "resolveJsonModule": true,
      "skipLibCheck": true,
      "verbatimModuleSyntax": true
    }
  }
  ```
- [ ] Every package `tsconfig.json` extends it. Add a `typecheck` script (`tsc --noEmit`) to every TS package.
- [ ] Use the TypeScript version that `create-next-app`/the template installed; pin it in the root `devDependencies` so all packages share it.

### 1.5 Lint & format

- [ ] Prettier at the root: `pnpm add -Dw prettier prettier-plugin-tailwindcss`. `.prettierrc`:
  ```json
  {
    "semi": true,
    "singleQuote": true,
    "trailingComma": "all",
    "printWidth": 100,
    "plugins": ["prettier-plugin-tailwindcss"]
  }
  ```
  `.prettierignore`: `pnpm-lock.yaml`, `.next`, `dist`, `coverage`, `packages/db/prisma/migrations`.
- [ ] ESLint (flat config) in `packages/config`: `next/core-web-vitals`, `typescript-eslint` recommended, `eslint-config-prettier`, plus:
  - `eslint-plugin-boundaries` (module rules, configured in Phase 8),
  - `no-console: ["error", { allow: ["warn", "error"] }]`,
  - `react/jsx-no-literals` (or `eslint-plugin-i18next` `no-literal-string`) for `apps/web/src/modules/**` → forbids hard-coded UI strings,
  - `no-restricted-syntax` to ban `Math.random` in `packages/crypto` and `modules/{access,vault,export,referral}`,
  - `no-restricted-imports` to block `@bruh/db` and `@prisma/*` outside `app/api/**`, `app/partner/**`, `packages/db/**`.
- [ ] Root scripts in `package.json`:
  ```json
  {
    "scripts": {
      "dev": "turbo run dev",
      "build": "turbo run build",
      "lint": "turbo run lint",
      "typecheck": "turbo run typecheck",
      "test": "turbo run test",
      "format": "prettier --write .",
      "format:check": "prettier --check .",
      "i18n:check": "pnpm --filter @bruh/i18n check",
      "db:migrate": "pnpm --filter @bruh/db migrate",
      "db:seed": "pnpm --filter @bruh/db seed",
      "db:snapshot": "pnpm --filter @bruh/db snapshot",
      "db:studio": "pnpm --filter @bruh/db studio",
      "e2e": "pnpm --filter web e2e"
    }
  }
  ```
- [ ] `turbo.json`:
  ```json
  {
    "$schema": "https://turbo.build/schema.json",
    "tasks": {
      "build": { "dependsOn": ["^build"], "outputs": [".next/**", "!.next/cache/**", "dist/**"] },
      "dev": { "cache": false, "persistent": true },
      "lint": {},
      "typecheck": { "dependsOn": ["^typecheck"] },
      "test": { "outputs": ["coverage/**"] }
    }
  }
  ```

### 1.6 Git hooks & commit rules

- [ ] `pnpm add -Dw husky lint-staged @commitlint/cli @commitlint/config-conventional`
- [ ] `pnpm exec husky init`
- [ ] `.husky/pre-commit` → `pnpm exec lint-staged`
- [ ] `.husky/commit-msg` → `pnpm exec commitlint --edit "$1"`
- [ ] `.husky/pre-push` → `pnpm typecheck`
- [ ] `commitlint.config.mjs` → `export default { extends: ['@commitlint/config-conventional'], rules: { 'scope-enum': [2, 'always', ['repo','ui','i18n','contracts','crypto','db','docker','ci','pwa','disguise','access','exit','vault','export','triage','allies','safety-plan','assistant','ai','referral','partner','settings','data','docs']] } };`
- [ ] `lint-staged` in root `package.json`:
  ```json
  "lint-staged": {
    "*.{ts,tsx,js,mjs}": ["eslint --fix", "prettier --write"],
    "*.{json,md,css,yml,yaml}": ["prettier --write"]
  }
  ```
- [ ] Test: a commit with message `wip` must be **rejected**; `chore(repo): test hooks` must pass.

### 1.7 Testing tools (installed now so nobody has to later)

- [ ] `vitest` in `packages/crypto`, `packages/contracts`, `packages/i18n`, `apps/web` (with `jsdom` / `happy-dom` and `@testing-library/react` for web).
- [ ] `fake-indexeddb` as dev dep in `apps/web` (for vault tests).
- [ ] `@playwright/test` in `apps/web`; `pnpm exec playwright install chromium`; `e2e/` folder with one smoke test (`page loads`).

**Exit criteria:** `pnpm install && pnpm dev` works on every teammate's laptop; `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build` succeed; bad commit messages are rejected; all package folders exist.

---

## Phase 2 — Repo rules & GitHub configuration · R1 (+ ALL review)

- [x] `CONTRIBUTING.md` — copy the rules from Appendix D (branching, commits, PR checklist, DoD, module ownership, contract lock, i18n & UI rules, security rules).
- [x] `README.md` — project one-liner (neutral wording), prerequisites, core quick start (`pnpm i`, `pnpm dev`), backend quick start when enabled (`docker compose up -d db`, `pnpm db:migrate`, `pnpm db:seed`), scripts table, folder map, links to SPEC/ROADMAP.
- [x] `.github/CODEOWNERS`:
  ```
  *                                @<R1>
  /packages/ui/                    @<R2>
  /packages/contracts/             @<R1> @<R2> @<R3>
  /packages/crypto/                @<R1>
  /packages/db/                    @<R1> @<R3>
  /packages/i18n/                  @<R2> @<R4>
  /apps/web/src/modules/disguise/  @<R2>
  /apps/web/src/modules/triage/    @<R2>
  /apps/web/src/modules/vault/     @<R1>
  /apps/web/src/modules/assistant/ @<R3>
  /services/ai/                    @<R3>
  /data/                           @<R4>
  /docs/                           @<R4> @<R1>
  ```
- [x] `.github/pull_request_template.md` (Appendix D.2 checklist).
- [x] `.github/ISSUE_TEMPLATE/feature.md` and `bug.md` (short: context, acceptance criteria, module, screenshots).
- [ ] GitHub **Settings → Branches → Add rule for `main`**: require PR, 1 approval, require status checks (CI, added in Phase 7), require branches up to date, dismiss stale approvals, block force pushes and deletion. Allow **squash merge only**; enable "automatically delete head branches".
- [ ] GitHub **labels**: one per module (`mod:vault`, `mod:triage`, …), plus `must`, `should`, `could`, `blocked`, `i18n`, `design`, `security`.
- [ ] GitHub **Project board** (Kanban: Backlog → Ready → In progress → Review → Done). Create one issue per Phase 9 module task, labelled with priority and owner. _(Fastest: one issue per `###` heading in Phase 9.)_
- [x] `docs/adr/000-decisions.md` (Phase 0 table) and `docs/adr/001…011` stubs, one per decision in SPEC §6.2 (5–10 lines each: context, decision, consequences).
- [x] Copy `SPEC.md` and `ROADMAP.md` into `docs/`.

**Exit criteria:** `main` is protected; CONTRIBUTING, README, CODEOWNERS, templates merged via PR; board populated.

---

## Phase 3 — Design system, tokens & light/dark themes · R2

> Goal: before any feature screen exists, the look is decided and encoded. Features only _compose_ `@bruh/ui` components.

### 3.1 Tokens ([LOCKED] after this phase)

- [x] In `packages/ui/src/styles/globals.css` (generated by shadcn), define the palette in **semantic CSS variables** for `:root` and `.dark`. Keep shadcn's names and add our extras:
  ```css
  @import 'tailwindcss';
  @custom-variant dark (&:is(.dark *));

  :root {
    --radius: 0.75rem;
    --background: oklch(0.985 0.008 85); /* warm off-white */
    --foreground: oklch(0.25 0.02 60);
    --card: oklch(1 0 0);
    --card-foreground: var(--foreground);
    --muted: oklch(0.95 0.01 85);
    --muted-foreground: oklch(0.48 0.02 60);
    --primary: oklch(0.45 0.08 200); /* calm deep teal */
    --primary-foreground: oklch(0.98 0 0);
    --secondary: oklch(0.93 0.02 85);
    --secondary-foreground: var(--foreground);
    --accent: oklch(0.9 0.04 160);
    --accent-foreground: var(--foreground);
    --destructive: oklch(0.55 0.18 25);
    --success: oklch(0.55 0.12 150);
    --warning: oklch(0.75 0.14 80);
    --exit: oklch(0.3 0.03 260); /* Quick Exit: high contrast, not alarm-red */
    --exit-foreground: oklch(0.99 0 0);
    --border: oklch(0.9 0.01 85);
    --input: oklch(0.9 0.01 85);
    --ring: oklch(0.45 0.08 200);
  }
  .dark {
    --background: oklch(0.18 0.01 260);
    --foreground: oklch(0.93 0.01 85);
    --card: oklch(0.22 0.01 260);
    --muted: oklch(0.26 0.01 260);
    --muted-foreground: oklch(0.7 0.01 85);
    --primary: oklch(0.72 0.08 200);
    --primary-foreground: oklch(0.18 0.01 260);
    --destructive: oklch(0.65 0.17 25);
    --exit: oklch(0.95 0.01 85);
    --exit-foreground: oklch(0.18 0.01 260);
    --border: oklch(0.3 0.01 260);
    /* …define every variable from :root… */
  }
  @theme inline {
    --color-background: var(--background);
    --color-foreground: var(--foreground);
    --color-primary: var(--primary);
    --color-primary-foreground: var(--primary-foreground);
    --color-exit: var(--exit);
    --color-exit-foreground: var(--exit-foreground);
    --color-success: var(--success);
    --color-warning: var(--warning);
    /* …map every token… */
    --radius-lg: var(--radius);
    --font-sans: var(--font-latin), var(--font-ethiopic), system-ui, sans-serif;
  }
  ```
  _(Values above are a starting point — R2 adjusts them, then checks every foreground/background pair for ≥ 4.5:1 contrast, ≥ 7:1 for `exit`.)_
- [x] Spacing: Tailwind's default 4 px scale only. Radius: `rounded-lg` (= `--radius`) for cards/buttons, `rounded-full` for icon buttons.
- [x] Touch targets: add utility `.tap { min-height: 48px; min-width: 48px; }` (or `min-h-12 min-w-12`) and use it on every interactive element.
- [x] Motion: global `@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation: none !important; transition: none !important; } }`.

### 3.2 Fonts (self-hosted, works offline and in Docker builds without internet)

- [x] Download **Noto Sans Ethiopic** (variable) and **Noto Sans** (or Inter) `.woff2` files into `apps/web/src/app/fonts/` (commit them; ~100–300 KB each, subset if possible).
- [x] Load with `next/font/local` in `app/layout.tsx`, exposing CSS variables `--font-ethiopic` and `--font-latin`. _(Using `next/font/google` also self-hosts, but needs internet at build time — risky at the venue.)_
- [x] CSS: `:lang(am), :lang(ti) { font-family: var(--font-ethiopic), var(--font-latin), sans-serif; line-height: 1.7; }`.
- [x] Base font size 16 px; never below 14 px for secondary text.

### 3.3 Theme switching (light / dark / system)

- [x] `pnpm --filter web add next-themes`
- [x] `apps/web/src/shared/providers/theme-provider.tsx` wraps `ThemeProvider` with `attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange` and a **neutral `storageKey`** (e.g., `bn-theme`, not `vault-theme`).
- [x] `<html lang={locale} suppressHydrationWarning>` in `app/layout.tsx`.
- [x] `ThemeToggle` component in `@bruh/ui` (Light / Dark / System, icons Sun/Moon/Monitor, labels via i18n).
- [x] Set manifest/`<meta name="theme-color">` for both schemes (`media="(prefers-color-scheme: dark)"`).

### 3.4 Component library (`packages/ui`)

- [x] Add shadcn primitives: `pnpm dlx shadcn@latest add button input textarea label card dialog sheet drawer tabs badge select switch checkbox radio-group progress skeleton separator scroll-area tooltip sonner form` (run from `apps/web`; the monorepo config writes them to `packages/ui`).
  - Implementation note: the generator download was impractical on the current network, so these primitives were implemented manually in `@bruh/ui` in shadcn style; Radix, Vaul, Sonner, and React Hook Form are used where appropriate.
- [x] Customize **once** (sizes `sm|md|lg`, default size `lg` on mobile = 48 px height; focus ring uses `--ring`).
- [x] Build our own composite components in `packages/ui/src/components/`:
  - [x] `PinPad` (3×4 numeric keypad, large keys, haptic `navigator.vibrate?.(10)` optional, no visible "PIN" wording — reused by the disguise keypad)
  - [x] `QuickExitButton` (fixed position, `bg-exit text-exit-foreground`, icon `X`/`LogOut` + short label, `aria-label` from i18n) — _logic lives in `modules/exit`; UI only here_
  - [x] `PageHeader` (title, back, actions slot)
  - [x] `IconAction` (icon + label stacked; for low-literacy menus)
  - [x] `ResourceCard` (name, category icon, hours, call/copy buttons)
  - [x] `EmptyState`, `ListItem`, `StepDots` (wizard progress), `ConfirmDialog`
  - [x] `LanguageSwitcher` (shell; wired in Phase 4)
  - [x] `ThemeToggle`
- [x] Icons: `lucide-react` only; create `packages/ui/src/icons.ts` re-exporting the allowed set (keeps bundle small and icons consistent).
- [x] Export everything from `packages/ui/src/index.ts`; apps import `@bruh/ui` only.

### 3.5 Kitchen-sink page & design doc

- [x] `apps/web/src/app/dev/ui/page.tsx` — renders every component in every variant + theme toggle + language switcher. Return `notFound()` when `process.env.NODE_ENV === 'production'`.
- [x] `docs/design-system.md` — tokens table, typography, spacing, component list with "when to use", do/don't list, trauma-informed rules (SPEC §7), screenshot of kitchen sink in light and dark.
- [x] **Design rules (copy into CONTRIBUTING):**
  1. No hex/rgb/hsl/oklch literals outside `globals.css`. No arbitrary Tailwind colors (`bg-[#…]`).
  2. No new component if one in `@bruh/ui` fits; propose additions to R2.
  3. Every screen is checked in light + dark and en + am + om before PR.
  4. Primary actions = icon + label; one primary action per screen.
  5. No red except destructive actions; no flashing/auto-playing media.

**Exit criteria:** kitchen-sink page looks correct in light and dark, with Amharic text rendering in Noto Sans Ethiopic; contrast checked; `docs/design-system.md` merged; tokens locked [LOCKED].

---

## Phase 4 — Internationalization foundation (`en` · `am` · `om`) · R2 (code) + R4 (content)

### 4.1 Catalog structure

- [x] `packages/i18n/messages/{en,am,om}/` with one JSON per namespace: `common.json`, `disguise.json`, `access.json`, `exit.json`, `vault.json`, `export.json`, `triage.json`, `allies.json`, `safetyPlan.json`, `assistant.json`, `settings.json`, `partner.json`.
- [x] `packages/i18n/src/index.ts` exports `LOCALES = ['en','am','om'] as const`, `DEFAULT_LOCALE = 'am'`, `LOCALE_LABELS = { en: 'English', am: 'አማርኛ', om: 'Afaan Oromoo' }`, and a `getMessages(locale)` that merges namespaces.
- [x] Type-safe keys: generate a `Messages` type from `en` (`typeof import('../messages/en/…')`) and declare it for next-intl (`declare module 'next-intl' { interface AppConfig { Messages: Messages } }`).
- [x] Key style: `namespace.section.item` in camelCase, e.g. `vault.editor.saveButton`. ICU for variables/plurals: `"entriesCount": "{count, plural, one {# entry} other {# entries}}"`.

### 4.2 Key-check script (CI-enforced)

- [x] `packages/i18n/scripts/check.ts`: loads every namespace in every locale, flattens keys, and **fails** if a key is missing/extra in any locale, a value is empty, or ICU placeholders differ between locales. Also prints keys listed in `messages/_review.json` (machine-translated drafts awaiting native review) as warnings; `--strict` makes them errors (used before demo).
- [x] `"check": "tsx scripts/check.ts"` in `@bruh/i18n`; root script `pnpm i18n:check`.

### 4.3 Wiring next-intl (no locale in URL)

- [x] `pnpm --filter web add next-intl`
- [x] `apps/web/src/i18n/request.ts` — `getRequestConfig` reads locale from cookie `NEXT_LOCALE` (fallback `DEFAULT_LOCALE`) — used by the **partner portal** and server components.
- [x] Add the next-intl plugin in `next.config.ts` (`createNextIntlPlugin('./src/i18n/request.ts')`).
- [x] **Survivor app:** `apps/web/src/i18n/LocaleProvider.tsx` (client) — holds `locale` in React state, imports **all three** catalogs statically, renders `<NextIntlClientProvider locale={locale} messages={messages[locale]} timeZone="Africa/Addis_Ababa">`. Changing language = `setLocale()` → instant, no navigation, no reload, vault state preserved.
- [x] Persist the choice in `localStorage` under a neutral key (`bn-lang`) and set `document.documentElement.lang` on change (fonts switch via `:lang`).
- [x] First run: pick `navigator.languages` match among en/am/om, else `am`.
- [x] Wire `LanguageSwitcher` (native names, current one checked) into the kitchen-sink page and the disguise app's settings.

### 4.4 Content rules

- [ ] `docs/i18n-glossary.md` merged (from Phase 0) — **every translator uses it**.
- [ ] `en` is the source for keys; R4 + native speakers own `am` and `om` values. Developers add new keys to **all three files** in the same PR (draft translation + entry in `_review.json` if unsure).
- [ ] No string concatenation in code; no text inside images; numbers/dates via `useFormatter()`.
- [ ] Disguise strings are translated too (the expense app must look native in all three languages).

**Exit criteria:** switching en/am/om on the kitchen-sink page is instant with no reload; Amharic renders in the Ethiopic font; `pnpm i18n:check` passes and fails correctly when a key is removed from `om`.

---

## Phase 5 — Contracts, crypto skeleton, optional backend data foundation · R1 + R3

> **Dependency rule:** the offline core MVP requires only §5.1 (contracts) and §5.2 (crypto). Postgres/Prisma in §5.3 is required for the API-backed directory, assistant knowledge service, referrals, and partner portal. If the team is prioritizing the offline core, defer §5.3 and use bundled static resource data until the backend track is enabled.

### 5.1 Contracts ([LOCKED] after this phase)

- [x] Implement `packages/contracts/src/{locale,vault,directory,ai,referral}.ts` exactly as SPEC §6.6 (zod schemas + `export type X = z.infer<typeof X>`).
- [x] `index.ts` re-exports all. Unit test: valid/invalid fixture per schema.
- [x] Generate JSON Schema for the Python service if needed (`zod-to-json-schema` or zod's built-in JSON Schema export) → `services/ai/schemas/`.

### 5.2 Crypto package API (signatures + tests first, implementation in Phase 9.2/9.4)

- [x] `packages/crypto/src/index.ts` exports (all `async`, Web Crypto only):
      `randomBytes(n)`, `toBase64/fromBase64`, `toHex`, `sha256(bytes)`, `deriveKek(pin, salt, iterations)`, `generateDek()`, `wrapDek(dek, kek)`, `unwrapDek(wrapped, kek)`, `encryptJson(dek, obj)`, `decryptJson(dek, envelope)`, `encryptBlob(dek, buf)`, `decryptBlob(dek, …)`, `nextChainHash(prev, iv, ciphertext, createdAt)`, `verifyChain(envelopes)`, `generateOrgKeyPair()`, `encryptForOrg(orgPublicJwk, bytes)`, `decryptFromSurvivor(orgPrivateKey, payload)`.
- [x] Constants: `PBKDF2_ITERATIONS = 600_000`, `SALT_BYTES = 16`, `IV_BYTES = 12`.
- [x] Vitest (Node ≥ 20 has `globalThis.crypto.subtle`) test file skeleton listing every case from Appendix E.1.
- [x] Document the chain-verification limitation in the crypto README: the current unkeyed `chainHash` proves internal consistency only. It does not prove completeness, authenticity, or absence of rollback unless the latest chain head has been independently preserved through an export/backup stored elsewhere.
- [ ] Before locking crypto constants, run a target-device spike on a low-end Android phone: PBKDF2 unlock latency for the constant-work real/duress path, Web Crypto encrypt/decrypt round-trip for a photo-sized blob, and IndexedDB persistence. Record measurements in an ADR. If latency is unacceptable, revisit the design explicitly rather than silently weakening the KDF.

### 5.3 Postgres + Prisma

- [x] `pnpm --filter @bruh/db add -D prisma` and `pnpm --filter @bruh/db add @prisma/client @prisma/adapter-pg pg`; `pnpm --filter @bruh/db exec prisma init`.
- [x] Follow the **Prisma 7** setup: `prisma.config.ts` (schema path, migrations path, datasource URL from `DATABASE_URL`), generator `prisma-client` with explicit `output` (e.g. `../src/generated`), driver adapter `@prisma/adapter-pg`. _(Check the current Prisma quickstart — v7 changed these defaults.)_
- [x] `schema.prisma` models per SPEC §6.7: `Resource`, `ResourceTranslation` (or JSON localized columns), `KnowledgeSnippet` (`embedding Unsupported("vector(384)")?`), `Organization`, `PartnerUser`, `Referral`, `AuditLog`. Use `@@map` snake_case table names, `createdAt/updatedAt` on every table.
- [x] First migration: `pnpm --filter @bruh/db exec prisma migrate dev --create-only --name init` → edit the generated SQL to start with `CREATE EXTENSION IF NOT EXISTS vector;` → apply with `prisma migrate dev`.
- [x] Add an HNSW/IVFFlat index on `knowledge_snippet.embedding` in a follow-up SQL migration (`CREATE INDEX … USING hnsw (embedding vector_cosine_ops);`).
- [x] `packages/db/src/client.ts` — singleton PrismaClient (global cache in dev to avoid hot-reload connection storms); export `db` and types.
- [x] Scripts in `@bruh/db`: `migrate` (`prisma migrate dev`), `migrate:deploy`, `generate`, `seed` (`tsx src/seed.ts`), `snapshot`, `studio`.
- [x] `src/seed.ts`: reads `data/resources/*.yaml` + `data/knowledge/*.yaml`, validates each with `@bruh/contracts` (fails loudly on invalid data or missing `om`/`am`), upserts. Embeddings are filled later by the AI service (`/admin/reindex`) or a seed step when the AI service is up.
- [x] `data/resources/_example.yaml` showing one fully-filled entry so R4 can add the rest without touching code.
- [x] Also export a **static snapshot**: `pnpm db:snapshot` writes `apps/web/public/data/resources.json` from the YAML (offline fallback, bundled & precached).

**Exit criteria:** contracts & crypto API merged and frozen [LOCKED]; `pnpm db:snapshot` generates the offline JSON. If the backend track is enabled, `docker compose up -d db && pnpm db:migrate && pnpm db:seed` also creates tables and inserts example data.

---

## Phase 6 — Docker & environment (backend/full-stack track) · R1

> **Dependency rule:** Docker/Postgres are not required to prove the core offline PWA. They are required for the full-stack API, AI service, referrals, partner portal, and production-like deployment rehearsal. Keep the static offline resource snapshot working even when the backend is unavailable.

### 6.1 Environment variables

- [ ] `.env.example` (committed; real `.env` is git-ignored):
  ```dotenv
  # Postgres
  POSTGRES_USER=bruh
  POSTGRES_PASSWORD=change-me
  POSTGRES_DB=bruh
  DATABASE_URL=postgresql://bruh:change-me@localhost:5432/bruh
  # Web
  NEXT_PUBLIC_QUICK_EXIT_URL=https://www.google.com
  AI_SERVICE_URL=http://localhost:8000
  AI_TIMEOUT_MS=3000
  PARTNER_AUTH_SECRET=generate-with-openssl-rand-base64-32
  # AI service
  EMBEDDING_MODEL=intfloat/multilingual-e5-small
  WHISPER_MODEL=small
  ENABLE_TRANSCRIBE=false
  ```
- [x] `apps/web/src/shared/config/env.ts` validates env with zod at startup (server vars vs `NEXT_PUBLIC_*`), so a missing var fails fast with a clear message.

### 6.2 Dockerfiles

- [x] `apps/web/next.config.ts`: `output: 'standalone'`, `outputFileTracingRoot: path.join(__dirname, '../../')`, `transpilePackages: ['@bruh/ui','@bruh/i18n','@bruh/contracts','@bruh/crypto']`, `poweredByHeader: false`.
- [x] `docker/web.Dockerfile` (Turborepo prune pattern, non-root):
  ```dockerfile
  FROM node:24-alpine AS base
  RUN apk add --no-cache libc6-compat && corepack enable
  WORKDIR /app

  FROM base AS pruner
  COPY . .
  RUN pnpm dlx turbo prune web --docker

  FROM base AS builder
  COPY --from=pruner /app/out/json/ .
  RUN pnpm install --frozen-lockfile
  COPY --from=pruner /app/out/full/ .
  RUN pnpm --filter @bruh/db generate && pnpm turbo run build --filter=web

  FROM node:24-alpine AS runner
  WORKDIR /app
  ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
  RUN addgroup -S app && adduser -S app -G app
  COPY --from=builder --chown=app:app /app/apps/web/.next/standalone ./
  COPY --from=builder --chown=app:app /app/apps/web/.next/static ./apps/web/.next/static
  COPY --from=builder --chown=app:app /app/apps/web/public ./apps/web/public
  USER app
  EXPOSE 3000
  HEALTHCHECK CMD wget -qO- http://127.0.0.1:3000/api/health || exit 1
  CMD ["node", "apps/web/server.js"]
  ```
- [x] `docker/migrate.Dockerfile` (or a `migrate` stage in the same file) that runs `prisma migrate deploy && pnpm db:seed` once, then exits.
- [ ] `services/ai/Dockerfile` (Phase 9.7): `python:3.12-slim`, install CPU-only torch + deps, **download the embedding model at build time** (`RUN python -c "from sentence_transformers import SentenceTransformer; SentenceTransformer('intfloat/multilingual-e5-small')"`), non-root user, `uvicorn main:app --host 0.0.0.0 --port 8000`.
- [x] `.dockerignore`: `node_modules`, `.next`, `.turbo`, `.git`, `.env`, `coverage`, `**/__pycache__`, `.venv`, `playwright-report`.

### 6.3 Compose

- [x] `docker-compose.yml` (dev — DB in Docker, app on host for fast hot reload; or everything in Docker):
  ```yaml
  name: bruh-enat
  services:
    db:
      image: pgvector/pgvector:pg17
      environment:
        POSTGRES_USER: ${POSTGRES_USER}
        POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
        POSTGRES_DB: ${POSTGRES_DB}
      ports: ["5432:5432"]
      volumes: [db-data:/var/lib/postgresql/data]
      healthcheck:
        test: ["CMD-SHELL", "pg_isready -U ${POSTGRES_USER} -d ${POSTGRES_DB}"]
        interval: 5s
        retries: 10

    migrate:
      build: { context: ., dockerfile: docker/migrate.Dockerfile }
      environment: { DATABASE_URL: postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@db:5432/${POSTGRES_DB} }
      depends_on: { db: { condition: service_healthy } }
      profiles: ["full"]

    web:
      build: { context: ., dockerfile: docker/web.Dockerfile }
      env_file: .env
      environment:
        DATABASE_URL: postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@db:5432/${POSTGRES_DB}
        AI_SERVICE_URL: http://ai:8000
      ports: ["3000:3000"]
      depends_on:
        db: { condition: service_healthy }
        migrate: { condition: service_completed_successfully }
      profiles: ["full"]

    ai:
      build: { context: services/ai }
      env_file: .env
      environment: { DATABASE_URL: postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@db:5432/${POSTGRES_DB} }
      ports: ["8000:8000"]
      depends_on: { db: { condition: service_healthy } }
      profiles: ["ai", "full"]

  volumes:
    db-data:
  ```
  - `docker compose up -d db` → daily development (run `pnpm dev` on host).
  - `docker compose --profile ai up -d` → DB + AI service.
  - `docker compose --profile full up --build` → the whole production-like stack (use this for demo rehearsal).
- [x] `docker-compose.prod.yml` overrides: no exposed DB port, `restart: unless-stopped`, a `caddy` service for automatic HTTPS (`caddy reverse-proxy --from your.domain --to web:3000`).
- [x] `apps/web/src/app/api/health/route.ts` → `{ status: 'ok', db: 'ok' | 'down', ai: 'ok' | 'down' | 'disabled' }`.

### 6.4 HTTPS for phone testing (Service Worker + `crypto.subtle` need a secure context)

- [x] Document in README: `http://localhost` works on the laptop; **`http://192.168.x.x` on a phone does not** (no SW, no Web Crypto). For phones use the deployed HTTPS URL or `cloudflared tunnel --url http://localhost:3000` (or `ngrok http 3000`).
- [x] Chrome remote debugging (`chrome://inspect`) with the phone over USB as an alternative (port-forwarding makes it `localhost` on the phone).

**Exit criteria:** fresh clone → `cp .env.example .env` → `docker compose --profile full up --build` serves the app on :3000 with a healthy DB; README documents all three modes and the HTTPS rule.

---

## Phase 7 — CI pipeline (GitHub Actions) · R1

- [x] `.github/workflows/ci.yml`:
  ```yaml
  name: CI
  on:
    pull_request:
    push: { branches: [main] }
  concurrency: { group: ci-${{ github.ref }}, cancel-in-progress: true }
  jobs:
    web:
      runs-on: ubuntu-latest
      services:
        postgres:
          image: pgvector/pgvector:pg17
          env: { POSTGRES_USER: bruh, POSTGRES_PASSWORD: bruh, POSTGRES_DB: bruh }
          ports: ["5432:5432"]
          options: >-
            --health-cmd "pg_isready -U bruh" --health-interval 5s --health-retries 10
      env:
        DATABASE_URL: postgresql://bruh:bruh@localhost:5432/bruh
      steps:
        - uses: actions/checkout@v4
        - uses: pnpm/action-setup@v4
        - uses: actions/setup-node@v4
          with: { node-version-file: .nvmrc, cache: pnpm }
        - run: pnpm install --frozen-lockfile
        - run: pnpm format:check
        - run: pnpm i18n:check
        - run: pnpm --filter @bruh/db generate
        - run: pnpm --filter @bruh/db migrate:deploy
        - run: pnpm lint
        - run: pnpm typecheck
        - run: pnpm test
        - run: pnpm build
    ai:
      runs-on: ubuntu-latest
      defaults: { run: { working-directory: services/ai } }
      steps:
        - uses: actions/checkout@v4
        - uses: actions/setup-python@v5
          with: { python-version: "3.12" }
        - run: pip install -r requirements-dev.txt
        - run: ruff check . && ruff format --check .
        - run: pytest -q
    docker:
      if: github.ref == 'refs/heads/main'
      runs-on: ubuntu-latest
      steps:
        - uses: actions/checkout@v4
        - run: docker build -f docker/web.Dockerfile .
  ```
  _(Add the `ai` job once `services/ai` exists; the `ai` tests must not download the big model — mock the embedder.)_
- [ ] Add a Playwright e2e job (Phase 10) that runs against `pnpm build && pnpm start`.
- [ ] Mark `web` (and later `ai`, `e2e`) as **required checks** in branch protection.
- [ ] Optional: Dependabot for npm + pip + GitHub Actions (weekly), `pnpm audit --prod` step (non-blocking).

**Exit criteria:** CI runs on every PR, is green on `main`, and is required for merging.

---

## Phase 8 — PWA shell, app architecture, security headers, module skeletons · R1 + R2

> After this phase the "foundation gate" closes: every teammate can build their module in their own folder without touching anyone else's.

### 8.1 Single-route survivor app (state machine, no sensitive URLs)

- [x] `pnpm --filter web add zustand dexie`
- [x] `apps/web/src/app/page.tsx` renders `<SurvivorApp />` (client component) — the **only** survivor route.
- [x] `apps/web/src/shared/app-state/store.ts` (zustand, **no persist**):
  ```ts
  type Mode = 'disguise' | 'setup' | 'vault' | 'decoy';
  type Screen =
    | 'home'
    | 'entries'
    | 'editor'
    | 'triage'
    | 'assistant'
    | 'safetyPlan'
    | 'allies'
    | 'export'
    | 'settings';
  // state: mode, screen, screenParams; actions: unlock(), lock(), goTo(screen, params), wipe()
  ```
- [x] Navigation inside the vault = `goTo()` state changes only. **Never** `router.push`, `<Link>`, or `history.pushState` in survivor modules (add an ESLint `no-restricted-imports` rule for `next/link` and `next/navigation` under `modules/{access,vault,export,triage,assistant,allies,safety-plan,referral}`).
- [x] Vault screens are loaded with `next/dynamic(() => import(...), { ssr: false })` so their code/strings are **not in the initial HTML** (SPEC FR-01).
- [x] `SurvivorApp` renders: `mode === 'disguise'` → `<DisguiseApp/>`; `'setup'` → `<PinSetup/>`; `'vault' | 'decoy'` → `<VaultShell/>` (header with Quick Exit, bottom icon nav, current screen).
- [x] Session keys live in a **module-scoped variable** inside `modules/access/lib/session.ts` (not in React state, not in zustand), with `getDek()`, `setDek()`, `clearDek()`.

### 8.2 IndexedDB (Dexie) schema with neutral names

- [x] `apps/web/src/shared/storage/db.ts`:
  ```ts
  export const db = new Dexie('birr-notes'); // neutral DB name
  db.version(1).stores({
    expenses: '++id, date, category', // disguise data (plain, harmless)
    settings: 'key', // wrapped DEK, salts, duress verifier, kdf params (neutral key names)
    records: 'id, kind, createdAt, prevId', // encrypted payload + limited plaintext metadata
    files: 'id', // encrypted media blobs { id, iv, data: ArrayBuffer }
  });
  ```
- [x] Request persistent storage after vault setup: `navigator.storage.persist?.()` (reduces risk of the browser evicting data).
- [x] **Privacy note:** this schema indexes plaintext metadata (`kind`, `createdAt`, `prevId`) outside the encrypted payload. It does not expose entry content, but it can expose record count, timing, type, and ordering to a forensic observer. Record this as accepted residual risk in the threat model. If stronger secrecy is required, store opaque envelopes and decrypt/sort them in memory instead of indexing sensitive metadata.

### 8.3 Service worker & manifest (Serwist)

- [x] `pnpm --filter web add @serwist/next && pnpm --filter web add -D serwist` — follow Serwist's Next.js guide. _(If your Next.js version builds with Turbopack by default, either use `@serwist/turbopack` or build with `next build --webpack`; decide once and document in ADR-009.)_
- [x] `apps/web/src/app/sw.ts`: precache the build manifest (app shell, JS chunks incl. lazy vault chunks, fonts, `/data/resources.json`, icons); runtime caching:
  - `/api/resources` → StaleWhileRevalidate
  - `/api/assist`, `/api/transcribe`, `/api/referrals`, `/api/partner/*`, `/partner/*` → **NetworkOnly** (never cached)
  - navigation fallback → cached `/`
- [x] Disable the SW in `next dev`; test it with `pnpm build && pnpm start` (or the Docker `full` profile).
- [x] `apps/web/src/app/manifest.ts`: `name: 'Birr Notes'`, `short_name: 'Birr Notes'`, `description` neutral (e.g., "Simple daily expense notes"), `start_url: '/'`, `scope: '/'`, `display: 'standalone'`, `background_color`/`theme_color` from tokens, `icons` 192/512 + maskable — **neutral wallet/coin icon**.
- [x] `layout.tsx` metadata: neutral `title`, `description`, `applicationName`, `appleWebApp` title, icons; `robots: { index: false }`.
- [x] Add an "Install app" hint inside the disguise settings (uses `beforeinstallprompt` on Android; iOS shows "Share → Add to Home Screen" instructions).

### 8.4 Security headers (`next.config.ts` → `headers()`)

- [x] For all routes:
  ```ts
  const csp = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline'", // Next.js + next-themes inline scripts; no third-party origins
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' blob: data:",
    "media-src 'self' blob:",
    "font-src 'self'",
    "connect-src 'self'",
    "worker-src 'self'",
    "manifest-src 'self'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');
  // headers: Content-Security-Policy, Referrer-Policy: no-referrer, X-Content-Type-Options: nosniff,
  // Permissions-Policy: camera=(self), microphone=(self), geolocation=(), interest-cohort=()
  ```
  _(Nonce-based CSP requires dynamic rendering; `'unsafe-inline'` with zero third-party origins is the pragmatic hackathon choice — note it in ADR.)_
- [x] Verify in DevTools: no CSP violations on every screen.

### 8.5 Module skeletons & boundaries

- [x] Create every module folder from SPEC §6.3 with:
  ```
  modules/<name>/
    components/      # React components (UI only, compose @bruh/ui)
    hooks/           # React hooks
    lib/             # pure logic (unit-testable, no React)
    store/           # module-local state (optional)
    index.ts         # PUBLIC API — the only file other modules may import
    README.md        # owner, purpose, public API, i18n namespace
  ```
- [x] Each `index.ts` exports a placeholder screen component so `SurvivorApp` compiles end-to-end before feature implementation begins.
- [x] Configure `eslint-plugin-boundaries`: element types `app`, `module`, `shared`, `package`; rules: `module → module` only via `index.ts`; `shared → module` forbidden; `package → app` forbidden.
- [x] Shared utilities (`shared/lib`): `cn`, `useIdleTimer(ms, onIdle)`, `useVisibilityChange(onHidden)`, `formatDate(locale)`, `download(blob, filename)`.

### 8.6 Foundation gate (everyone verifies on their own machine)

- [x] Fresh clone → install → `pnpm dev` works. If the backend track is enabled, also verify `docker compose up -d db` → migrate → seed.
- [x] Kitchen-sink page OK in light/dark × en/am/om.
- [ ] Production build is installable on a phone over HTTPS and opens offline (airplane mode) to the disguise placeholder.
- [ ] CI green; branch protection on; board populated; everyone knows their module folder.

**Exit criteria:** the gate above passes. [LOCKED] Contracts, crypto API, tokens, module public APIs, and — if the backend track is enabled — the Prisma schema are now locked.

---

## Phase 9 — Feature modules (parallel build) · ALL

> **Work lanes** (run in parallel, one branch per task; merge small green PRs frequently):
>
> - **Lane R1:** 9.2 Access → 9.4 Vault → 9.5 Export
> - **Lane R2:** 9.1 Disguise → 9.3 Quick Exit → 9.6 Triage UI → 9.10 Settings → 9.8 Allies → 9.9 Safety plan
> - **Lane R3:** 9.6 data snapshot + optional directory API → 9.7 Assistant + AI service → (Could) 9.11 Referral, 9.12 Voice, 9.13 USSD/Telegram
> - **Lane R4:** data YAML, translations (`am`, `om`), glossary, copy review in the running app, demo script, deck
>
> Every task below lists **acceptance criteria (AC)** — the PR reviewer checks them.

### 9.1 Disguise shell — "Birr Notes" expense tracker · R2 · **Must**

- [ ] `DisguiseApp` home: today's total, month total, list of recent expenses, big "+ Add" button.
- [ ] Add-expense screen: amount keypad (`PinPad`), category chips (food, transport, coffee, phone credit, market…), note field, "Save".
- [ ] Expenses persisted in `db.expenses` (plain data — it is the cover story).
- [ ] Ship with 10–20 realistic seeded expenses on first launch (so it never looks empty/new).
- [ ] Disguise settings: language, theme, "Install app", About (version) — all neutral.
- [ ] **Unlock trigger hook** `useSecretTrigger()`: on long-press (≥ 1 s) of "Save", pass the typed digits to `access.tryUnlock(digits)`; if it returns `'none'`, save it as a normal expense.
- [ ] **Setup trigger:** hidden gesture from Phase 0 (e.g., 5 taps on the logo in About) → `mode = 'setup'` only if no vault exists yet.
- [ ] All strings in `disguise` namespace (en/am/om).
- AC: a stranger can use the app as a budget tracker for 2 minutes and find nothing odd; no GBV wording anywhere; works offline; correct in both themes and 3 languages.

### 9.2 Access — PIN setup, unlock, duress, auto-lock · R1 · **Must**

- [ ] Implement in `@bruh/crypto`: `deriveKek`, `generateDek`, `wrapDek`, `unwrapDek`, `sha256` (+ tests).
- [ ] `PinSetup` screen: explain in 3 short lines (icons) → enter Real PIN (≥ 6 digits) twice → enter Duress PIN (≠ real) twice → optional long passphrase toggle → clearly warn that using the duress PIN permanently destroys the real vault → done. This copy and behavior require GBV/survivor-support expert review before real-world use.
- [ ] Setup logic: generate `vaultId`, salt(s), DEK; wrap DEK with KEK(realPin); store `{wrappedDek, salt, iterations, vaultId}` and a duress verifier `{duressSalt, duressHash = PBKDF2(duressPin)}` in `db.settings` under neutral keys.
- [ ] `tryUnlock(digits)` returns `'real' | 'duress' | 'none'`:
  - always run **both** derivations (constant work → indistinguishable timing);
  - `'real'`: unwrap DEK → `session.setDek()` → `mode='vault'`;
  - `'duress'`: **crypto-shred** (delete `wrappedDek` + salts, then clear `records` and `files` in the background) → create a decoy DEK + decoy entries → `mode='decoy'`;
  - `'none'`: increment a hidden counter with progressive delay (after 5 failures add 2 s, 10 → 10 s); caller saves it as an expense.
- [ ] `lock()`: `session.clearDek()`, reset zustand vault state, `mode='disguise'`, `screen='home'`.
- [ ] Auto-lock: `useVisibilityChange` → `lock()` when hidden; `useIdleTimer(120_000)` → `lock()`.
- [ ] Change PIN (settings): verify old → re-wrap DEK with new KEK (data is not re-encrypted).
- [ ] Decoy data generator: 3–5 harmless entries (e.g., "Market list", "Edir contribution reminder") in the current language.
- AC: real PIN opens vault; duress PIN opens a populated decoy and real data is unrecoverable afterwards (verified by test: unlock with real PIN after duress → `'none'`); wrong PIN saves an expense; app locks when switched away; real/duress timings are measured on the target device and have no user-perceptible difference; wrong-PIN progressive delay is documented separately.

### 9.3 Quick Exit · R2 · **Must**

- [ ] `useQuickExit()`: `access.lock()` → close all dialogs → clear in-memory drafts → `window.location.replace(process.env.NEXT_PUBLIC_QUICK_EXIT_URL)`.
- [ ] `QuickExitButton` visible on every vault/decoy/triage/assistant screen (top-right, fixed, ≥ 48 px).
- [ ] Hotkey: `Esc` twice within 1 s (desktop); optional: shake-to-exit via `devicemotion` (Could).
- [ ] Unsaved draft text is **discarded**, not saved (do no harm > convenience).
- AC: one tap leaves to the neutral site; pressing Back does not return into the vault (lands on the disguise or earlier site); re-opening the app shows the disguise.

### 9.4 Encrypted vault · R1 · **Must**

- [ ] `@bruh/crypto`: `encryptJson`, `decryptJson`, `encryptBlob`, `decryptBlob`, `nextChainHash`, `verifyChain` (+ tests from Appendix E.1).
- [ ] `modules/vault/lib/repo.ts`: `addEntry(payload, media[])`, `listEntries()`, `getEntry(id)`, `updateEntry(id, payload)` (creates a new envelope version, keeps old), `deleteEntry(id)`, `deleteAll()`. Every write computes `plaintextSha256` (inside payload) and `chainHash` (outside).
- [ ] Entries list screen: title, date, icons for attachments, empty state with gentle copy.
- [ ] Entry editor: title, "what happened" (multiline), when (date/time picker, "approximate" toggle), where (free text), tags (icon chips), attachments:
  - [ ] Photo: `<input type="file" accept="image/*" capture="environment">` → downscale to ≤ 1600 px via canvas → encrypt → `db.files`.
  - [ ] Audio: `MediaRecorder` (max 3 min) → encrypt → `db.files`; playback by decrypting to a `blob:` URL, revoked on unmount/lock.
- [ ] Entry detail: decrypted view + "Integrity check passed" badge from `verifyChain`. The UI must not claim legal proof or completeness; chain verification is an internal-consistency/tamper-evidence aid unless an independently preserved chain head is available.
- [ ] Decoy mode uses the same UI with the decoy DEK.
- [ ] **Never** write vault-content plaintext to `localStorage`, `sessionStorage`, IndexedDB, or console; revoke all `blob:` URLs on `lock()`. Documented envelope metadata may remain plaintext only if explicitly accepted in the threat model.
- AC: in DevTools → Application → IndexedDB, `records`/`files` payload fields contain only base64/binary ciphertext; plaintext metadata exposure matches the documented design; tampering with one record makes the integrity check fail when a trusted chain head is available; photo + audio round-trip works offline on an Android phone.

### 9.5 Export & backup · R1 · **Must** (backup + readable summary) / **Should** (PDF)

- [ ] **Encrypted backup** `.hh` file: ask for a passphrase (≥ 8 chars) → re-wrap DEK with KEK(passphrase) → JSON `{format: 'hh-backup/v1', wrappedDek, salt, iterations, envelopes, files}` → download. **Import** restores it (Settings).
- [ ] **Readable summary:** survivor selects entries → generates an HTML/printable view in the chosen language with: entry text, dates, `plaintextSha256`, `createdAt`, chain verification result, the latest chain head, and a neutral footer → `window.print()` / download.
- [ ] **PDF (S5):** `jspdf` (lazy-loaded) with the Ethiopic font embedded so Amharic renders; option "remove photo location data (EXIF)" (re-encoding through canvas strips EXIF).
- [ ] Every export shows a confirmation: "This file will be readable by anyone who opens it. Keep it somewhere safe."
- AC: backup → wipe browser data → import → entries restored and chain verifies; summary prints correctly in en/am/om.

### 9.6 Triage & verified directory · R2 (UI) + R3 (API/data) + R4 (data) · **Must**

- [ ] R4: fill `data/resources/*.yaml` with verified entries (min: 991, ambulance, EWLA, AWSAD, one medical one-stop center, one psychosocial service; Addis Ababa + Oromia + national). Run `pnpm db:snapshot` for the offline core; run `pnpm db:seed` as well when the backend track is enabled.
- [x] R3/backend track: `GET /api/resources` (filters `region`, `category`; zod-validated; `ETag` + `Cache-Control: public, max-age=300`). Only entries with `lastVerifiedDate` set are returned. The triage UI must not depend on this endpoint being present.
- [x] R2: `modules/triage/lib/useResources()`: read the bundled `/data/resources.json` immediately, refresh from `/api/resources` only when that API exists and the device is online, keep the last good copy in Dexie `settings`.
- [x] R2: `modules/triage/lib/rules.ts` — pure function `triage(answers) → HelpResource[]` (unit-tested):
  - Q1 "Are you safe right now?" → **No** → show 991 + ambulance immediately (skip Q2/Q3).
  - Q2 "What help do you need?" (icons: medical, legal, safe place, someone to talk to, report to police).
  - Q3 "Where are you?" (region list; "I'd rather not say" → national services).
- [ ] R2: Triage screens — one question per screen, large icon buttons, `StepDots`, Back, Quick Exit, result list of `ResourceCard`s with **Call** (`tel:`), **Copy number**, and **Send coded SMS** (from 9.8).
- [ ] "I'm in danger now" shortcut on the vault home → 991 call screen in one tap.
- AC: from vault home to a dialable verified number in ≤ 3 taps; works in airplane mode; all three languages; only verified entries appear.

### 9.7 Assistant + AI service · R3 · **Should**

**AI service (`services/ai`)**

- [x] Scaffold: `pyproject.toml`/`requirements.txt` (fastapi, uvicorn, pydantic, psycopg[binary], pgvector, sentence-transformers), `requirements-dev.txt` (pytest, ruff, httpx).
- [x] `main.py`: `GET /health`, `POST /assist`, `POST /admin/reindex` (computes embeddings for `knowledge_snippet` rows; protected by a shared secret env var), `POST /transcribe` (only if `ENABLE_TRANSCRIBE=true`).
- [x] `retrieval.py`: embed query (`"query: " + text` for e5 models) → pgvector cosine search filtered by `locale` (top 3) + keyword boost → if best score < threshold, return a safe "I don't know — here are services that can help" answer with triage link.
- [x] `safety.py`: emergency keyword lists in en/am/om (e.g., "kill", "bleeding", "now", "ይገድለኛል", "ድንገተኛ", "na ajjeesa"… — R4 validates) → `isEmergency: true` + 991 resource; disclaimer string per language.
- [x] Pydantic models mirror `@bruh/contracts` `AssistRequest/AssistResponse`.
- [x] **No logging of request bodies** (configure uvicorn access log without bodies; never `print(query)`).
- [x] Tests: emergency short-circuit, unknown question fallback, response schema, language routing (embedder mocked).
- [ ] Evaluate with R4's 20 questions per language; record hit-rate in `services/ai/EVAL.md`. If `om` quality is poor, rely on keyword matching for `om` and say so honestly.

**Web side**

- [x] `POST /api/assist` (Next.js) → validates with zod → forwards to `AI_SERVICE_URL/assist` with `AbortSignal.timeout(AI_TIMEOUT_MS)` → on any failure returns the client-fallback marker.
- [x] `modules/assistant/lib/fallback.ts`: same keyword + snippet matching over a bundled `knowledge.{en,am,om}.json` (generated from `data/knowledge`) → `source: 'offline-fallback'`.
- [x] Assistant screen: suggested question chips (low literacy), input box, answers as bubbles with linked `ResourceCard`s, the disclaimer under every answer, Quick Exit. Conversation lives in memory only and is cleared on lock. Before the first online request, disclose that the typed question leaves the device in plaintext to reach our server, is not stored or logged, and can be avoided by using the offline fallback.
- AC: answers come only from curated snippets; emergency phrases show 991 immediately in all 3 languages; with the AI container stopped the assistant still answers via fallback within 3 s.

### 9.8 Trusted allies & coded SMS · R2 · **Should**

- [x] Add up to 5 trusted contacts (name/nickname + phone) — stored as an encrypted envelope `kind: 'ally'`.
- [x] Choose/edit coded phrases (defaults per language, e.g. en "Can you bring the spices today?", am/om equivalents from R4).
- [x] "Send" opens `sms:<phone>?&body=<encoded phrase>` (Android & iOS formats differ — use `sms:${phone}?body=` and test both).
- AC: contacts are ciphertext at rest; the app never sends SMS itself; phrases are benign and localized.

### 9.9 Safety plan · R2 (+ R4 content) · **Should**

- [x] 5-step guided form (one step per screen): warning signs · safe places to go · trusted people · documents/items to keep ready · code word & what it means.
- [x] Stored as encrypted envelope `kind: 'safetyPlan'`; viewable, editable, printable via 9.5.
- AC: content reviewed by R4 against GBV guidance; trilingual; encrypted.

### 9.10 Settings · R2 · **Must** (language/theme/lock/wipe)

- [x] Vault settings: language, theme, change PIN, auto-lock delay (1/2/5 min), import/export backup, "How to open this space" help, **Delete everything** (double confirm → `deleteAll()` + remove keys → back to disguise as a fresh install).
- AC: every setting works in vault and decoy modes; delete-everything leaves no records/files/settings keys behind.

### 9.11 E2E referral + partner portal · R3 (+ R1 crypto review) · **Could**

- [x] `@bruh/crypto`: `generateOrgKeyPair`, `encryptForOrg`, `decryptFromSurvivor` (+ round-trip test).
- [x] Partner auth (Better Auth or Auth.js credentials provider, password hashing, httpOnly session cookie) under `/partner`; seed one demo org + staff user.
- [ ] Partner onboarding: generate key pair **in the browser** → upload public JWK → private key exported as a passphrase-encrypted file the org keeps (and kept in their IndexedDB).
- [x] Survivor flow (from a resource card with `acceptsReferrals`): pick entries → preview exactly what will be shared → confirm → encrypt → `POST /api/referrals` → show **case code** (e.g., 6 characters, no ambiguous letters) + "Call them and give this code".
- [x] Partner inbox: list referrals (code, date, status) → open → decrypt in browser → mark opened/closed. Writes `AuditLog`.
- [ ] Partner directory editor: edit own org's resource entries (requires re-verification flag for admin).
- AC: DB inspection shows referral payloads as ciphertext with only the documented routing metadata visible; only the right org can decrypt; survivor sees exactly what is shared before sending.

### 9.12 Voice-to-structured-log · R3 · **Could**

- [x] AI service `/transcribe`: `faster-whisper` (`small`, CPU int8), language `am` or `en`; simple rule-based extraction of date/location/summary; returns `TranscribeResponse`. Audio is processed in memory and discarded.
- [x] Web: in the entry editor, "Draft from my voice note" → explicit consent dialog ("Your recording will leave this device in plaintext, be sent to our server to be transcribed, processed in memory, and not stored") → fills editable fields.
- [x] `om` selected → button hidden with message "Voice drafting is not available in Afaan Oromoo yet."
- AC: draft is always editable; failure leaves the encrypted audio untouched.

### 9.13 Basic-phone fallback (pick ONE) · R3 · **Could**

- [ ] **Option A — USSD (Africa's Talking sandbox):** `POST /api/ussd` route in Next.js implementing the AT USSD protocol (`CON`/`END` text responses): language → need → region → list of verified numbers. Data from Postgres.
- [x] **Option B — Telegram bot:** small service (Python `python-telegram-bot` or Node `grammy`) as a Compose service: `/start` → language → need → region → numbers. No message storage.
- AC: demoable from the AT simulator or Telegram on stage; same verified data as the app.

### 9.14 Extras · **Could**

- [ ] Tigrinya (`ti`): add `messages/ti/*`, `ti` in `LOCALES`, `ti` values in data; font already supports Ethiopic.
- [x] Ethiopian calendar display in disguise + reports (vetted converter library or a small, tested conversion function).
- [ ] Pre-recorded audio prompts for triage questions in am/om (`<audio>` files, precached, ≤ 30 KB each).
- [x] Discreet mode: lowers screen brightness feel (dim overlay) and hides previews in the entries list.

---

## Phase 10 — Integration, QA & hardening · ALL

### 10.1 Integration rhythm

- [ ] Merge small green slices to `main` frequently during parallel work. Before merging: `git fetch && git rebase origin/main`, run `pnpm lint typecheck test`.
- [ ] After each merge, one person runs the **short smoke test** (Appendix E.2 rows 1–8) on the production build.
- [ ] Contract change needed? Stop, post in team chat, get all owners' approval, change in a dedicated PR, everyone rebases.

### 10.2 Automated tests

- [x] Unit (Vitest): everything in Appendix E.1 + `triage()` rules + i18n check + zod fixtures.
- [ ] E2E (Playwright, Chromium mobile viewport `Pixel 7`), in `apps/web/e2e/`:
  - [x] disguise loads, no GBV words in visible text (`expect(page.getByText(/violence|ጥቃት|jeequmsa/i)).toHaveCount(0)` — R4 supplies the word list)
  - [x] setup → real PIN unlock → add text entry → lock → unlock → entry still there
  - [x] duress PIN → decoy visible → real PIN afterwards no longer unlocks
  - [x] wrong PIN → becomes an expense
  - [x] language switch en→am→om while editing an entry → draft text preserved
  - [x] Quick Exit → URL is the neutral site; `page.goBack()` does not show the vault
  - [x] offline: `context.setOffline(true)` → reload → disguise works; vault/triage offline coverage partial (service-worker cached shell verified)
  - [x] assistant with AI down → fallback answer + disclaimer
  - [x] accessibility scan with `@axe-core/playwright` on disguise, vault home, triage (no serious/critical issues); assistant scan pending
- [x] Add the e2e job to CI (runs `pnpm build && pnpm start` then Playwright).

### 10.3 Security & privacy checklist (R1 signs off, R4 audits "do no harm")

- [ ] DevTools → Application: IndexedDB `records`/`files` payloads = ciphertext only; plaintext metadata exposure is documented/accepted or removed; `localStorage` contains only `bn-theme`, `bn-lang`; no sensitive cookies.
- [ ] DevTools → Network during a full session: no request contains vault entry plaintext; expected requests are only `/api/resources`, `/api/assist` (explicit assistant query only), optional `/api/referrals` (ciphertext).
- [ ] No third-party requests at all (Network filter: domain ≠ ours).
- [ ] No CSP violations in the console.
- [ ] Page title, manifest, icons, HTML source of `/` contain no GBV wording.
- [ ] Back-button test after Quick Exit on Android Chrome (browser tab and installed PWA).
- [ ] App switcher (recent apps) screenshot: auto-lock has returned to the disguise before the OS snapshot (test on Android).
- [x] `grep -rn "console.log" apps packages` → none in survivor modules.
- [ ] AI service logs contain no request bodies.
- [x] `pnpm audit --prod` reviewed; no high/critical in shipped deps (yaml bumped to 2.9.x for the one moderate).
- [ ] Copy and pitch materials say "reduced-trace"/"low-trace", never "zero-trace".
- [x] Threat-model wording states that static JS/service-worker inspection can reveal hidden-vault functionality to a technical adversary.
- [ ] IndexedDB metadata exposure (`kind`, timestamps, ordering) is either accepted and documented or removed by using opaque envelopes.
- [x] Assistant and transcription network disclosures are visible before first use.

### 10.4 Performance & accessibility

- [x] `pnpm build` output: first-load JS for `/` < 200 KB gzipped — measured 131 KB gzipped (vault chunks lazy).
- [ ] Lighthouse (mobile) on production build: PWA installable, Accessibility ≥ 95, Performance ≥ 85.
- [ ] Manual: 200% text zoom, TalkBack quick pass on disguise and triage, touch targets ≥ 48 px, focus visible.
- [ ] Both themes × 3 languages screenshot sweep of every screen (R2 + R4) — fix overflow/truncation (Amharic and Oromo strings are often longer than English).

### 10.5 Content review (R4)

- [ ] Every `am` and `om` string reviewed by a native speaker; `_review.json` empty; `pnpm i18n:check --strict` passes.
- [ ] Every resource entry has verifier + date; numbers called/confirmed.
- [ ] Copy uses survivor-centred, non-blaming language (glossary); no graphic words on the first screens.

**Exit criteria:** Appendix E.2 matrix passes on the production build on at least one real Android phone; security checklist signed off.

---

## Phase 11 — Deployment over HTTPS · R1

**Option A — VPS (recommended for full control):**

- [ ] Ubuntu VPS with Docker + Compose v2; DNS `A` record → VPS IP.
- [ ] `git clone` → `cp .env.example .env` (strong passwords, `PARTNER_AUTH_SECRET=$(openssl rand -base64 32)`) → `docker compose -f docker-compose.yml -f docker-compose.prod.yml --profile full up -d --build`.
- [ ] Caddy service issues the TLS certificate automatically; verify `https://<domain>/api/health`.
- [ ] Firewall: only 80/443 open (`ufw allow 80,443/tcp`), DB port not published.

**Option B — PaaS with Docker (Render / Railway / Fly.io):** web service from `docker/web.Dockerfile`, managed Postgres with the `vector` extension enabled, AI service from `services/ai/Dockerfile` (needs ~2 GB RAM; otherwise rely on fallback), env vars set in the dashboard, run `migrate:deploy` + `seed` as a release/one-off command.

**Option C — Laptop + tunnel (backup only):** `docker compose --profile full up -d` → `cloudflared tunnel --url http://localhost:3000`.

- [ ] Install the PWA on 2 phones from the HTTPS URL; open once online (caches everything), then test in airplane mode.
- [ ] Record the URL in README and the submission form.

**Exit criteria:** public HTTPS URL works; PWA installs; offline works after first load.

---

## Phase 12 — Demo & submission readiness · ALL

### 12.1 Preparation checklist

- [ ] Laptops + phones fully charged; chargers, power strip, USB cables, HDMI/USB-C adapter.
- [ ] Docker images pulled; `pnpm install` done; the repo builds offline (`pnpm build` with Wi-Fi off).
- [ ] Phone hotspot data bundle ready as Wi-Fi backup.
- [ ] Printed or easily accessible: Phase 9 task list, decisions table, verified resource list.
- [ ] Team chat channel ready for "merge now" / "contract change" calls.
- [ ] Demo phone: fresh install from the production URL, demo vault pre-populated with non-graphic sample entries, battery high, Do Not Disturb on, screen mirroring tested.
- [ ] Backup phone or backup local stack ready.

### 12.2 Final integration sequence

1. Pull `main`, verify the foundation gate, and confirm contracts are frozen.
2. Complete the Must modules in parallel lanes; merge small green PRs frequently.
3. After each merge, run the Appendix E.2 smoke rows on a production build.
4. Deploy the production build over HTTPS (Phase 11).
5. Run the full manual/security/accessibility matrix on at least one real Android phone.
6. Freeze the demo build with a tag such as `v1.0-demo` when it is stable.
7. Prepare the backup demo video and submission materials only after the build is stable.

### 12.3 Submission checklist

- [ ] Repository link (public or shared with judges as required) with the intended final commit on `main`, tagged appropriately.
- [ ] README: problem, solution, features, **how to run**, live URL, team, safety design summary, honest limitations.
- [ ] Demo video backup uploaded in the format required by the organizers.
- [ ] Architecture/pitch deck uploaded.
- [ ] Live URL works from a phone on mobile data.
- [ ] Every link in the submission opened once by someone who didn't write it.

---

## Phase 13 — Post-MVP improvements · ALL

> Only do this phase if the team is shortlisted or continuing the project **and** the organizers allow changes after any initial freeze. Otherwise, spend the time only on pitch, demo reliability, and Q&A preparation.

| Order | Focus                      | Tasks                                                                                                                                               |
| ----- | -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1     | Retro + feedback           | Short retro: judge/mentor feedback, bug list → GitHub issues; re-prioritize Should/Could.                                                           |
| 2     | Should items               | Finish assistant quality, allies, safety plan, encrypted backup/restore, PDF export.                                                                |
| 3     | Could items (pick max 2)   | Referral + partner portal (strongest story for "referral connections"), USSD/Telegram, Tigrinya.                                                    |
| 4     | Quality                    | Native-speaker review of all strings, accessibility fixes, performance budget, offline tests on several low-end Androids, security checklist again. |
| 5     | Team-chosen feature freeze | Only bug fixes after this point. Deploy the final tagged build. Full Appendix E run.                                                                |
| 6     | Rehearsal                  | Full pitch rehearsals, Q&A drill, backup video, final deck. Phones charged; PWA reinstalled fresh with demo data.                                   |

---

## Phase 14 — Pitch preparation & final presentation · R4 lead + ALL

### 14.1 Pitch structure

Adapt the timing to the organizers' required format.

| Section               | Who                    | Content                                                                                                                                 |
| --------------------- | ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Problem               | R4                     | 24% / 8% / **58% never tell anyone**; shared phones; fear of retaliation.                                                               |
| Persona               | R4                     | "Hiwot" story: what stops her today.                                                                                                    |
| **Live demo**         | R2 drives, R4 narrates | Appendix F script.                                                                                                                      |
| How it keeps her safe | R1                     | Data placement table, key wrapping + duress crypto-shred trade-off, hash-chain limitations, offline design, no accounts. Honest limits. |
| Impact & scale        | R4/R3                  | Trilingual, offline, Docker deploy anywhere, partner orgs maintain directory, referral pathway, cost ≈ hosting only.                    |
| Ask                   | R4                     | Pilot with EWLA/AWSAD/one-stop centers via MiNT incubation.                                                                             |

### 14.2 Q&A preparation

- [ ] Each member owns answers for their area; drill SPEC §12 questions + these: "What if the abuser installs spyware?", "How do survivors learn the app exists without the abuser knowing?" (distribution via health workers, word of mouth, posters with a neutral name), "How do you keep the directory up to date?", "Data protection law compliance?", "Why not native?", "What happens if she forgets her PIN?" (data is unrecoverable by design; backup file option), "Why does the duress PIN destroy evidence?" (explain the trade-off and expert-review requirement honestly).

### 14.3 Demo-day checklist

- [ ] Demo phone: fresh install from production URL, demo vault pre-populated (non-graphic sample entries), language set appropriately for the opening, battery high, Do Not Disturb on, screen mirroring tested with venue projector.
- [ ] Second phone with identical setup (backup).
- [ ] Laptop with local `docker compose --profile full` stack running + tunnel ready (backup).
- [ ] Backup video on laptop and USB stick.
- [ ] Airplane-mode demo moment rehearsed (shows offline).

---

## Appendix A — Command cheat sheet

| Task                       | Command                                                                                |
| -------------------------- | -------------------------------------------------------------------------------------- |
| Install deps               | `pnpm install`                                                                         |
| Start DB only              | `docker compose up -d db`                                                              |
| Start DB + AI              | `docker compose --profile ai up -d`                                                    |
| Full prod-like stack       | `docker compose --profile full up --build`                                             |
| Dev server                 | `pnpm dev`                                                                             |
| Migrate / seed / studio    | `pnpm db:migrate` · `pnpm db:seed` · `pnpm db:studio`                                  |
| Offline directory snapshot | `pnpm db:snapshot`                                                                     |
| Lint / types / tests       | `pnpm lint` · `pnpm typecheck` · `pnpm test`                                           |
| i18n check                 | `pnpm i18n:check` (`-- --strict` before demo)                                          |
| E2E                        | `pnpm e2e`                                                                             |
| Add a shadcn component     | `cd apps/web && pnpm dlx shadcn@latest add <name>`                                     |
| Add dep to a package       | `pnpm --filter <pkg> add <dep>`                                                        |
| New branch                 | `git switch -c feat/<module>-<short>`                                                  |
| Rebase on main             | `git fetch && git rebase origin/main`                                                  |
| Phone over HTTPS           | `cloudflared tunnel --url http://localhost:3000`                                       |
| Reset local DB             | `docker compose down -v && docker compose up -d db && pnpm db:migrate && pnpm db:seed` |

## Appendix B — Module public APIs ([LOCKED] after Phase 8)

| Module        | Exports (from `index.ts`)                                                     | Namespace    | Owner |
| ------------- | ----------------------------------------------------------------------------- | ------------ | ----- |
| `disguise`    | `DisguiseApp`, `useSecretTrigger`                                             | `disguise`   | R2    |
| `access`      | `PinSetup`, `tryUnlock`, `lock`, `isUnlocked`, `useAutoLock`, `getSessionDek` | `access`     | R1    |
| `exit`        | `QuickExitButton`, `useQuickExit`                                             | `exit`       | R2    |
| `vault`       | `EntriesScreen`, `EditorScreen`, `vaultRepo`                                  | `vault`      | R1    |
| `export`      | `ExportScreen`, `importBackup`                                                | `export`     | R1    |
| `triage`      | `TriageScreen`, `useResources`, `triage`                                      | `triage`     | R2    |
| `allies`      | `AlliesScreen`, `openCodedSms`                                                | `allies`     | R2    |
| `safety-plan` | `SafetyPlanScreen`                                                            | `safetyPlan` | R2    |
| `assistant`   | `AssistantScreen`                                                             | `assistant`  | R3    |
| `referral`    | `ReferralFlow`                                                                | `referral`   | R3    |
| `settings`    | `SettingsScreen`, `DisguiseSettings`                                          | `settings`   | R2    |

## Appendix C — Definition of Done (every PR)

- [ ] Acceptance criteria of the task met and demonstrated (screenshot/GIF in PR).
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm i18n:check` pass; CI green.
- [ ] No hard-coded strings; new keys in `en`, `am`, `om` (drafts listed in `_review.json`).
- [ ] Uses `@bruh/ui` components and tokens only; checked in light + dark.
- [ ] Works offline (if the feature is in the survivor app).
- [ ] No vault plaintext persisted or sent; assistant/transcription network use only through the disclosed explicit-consent path; no `console.log`.
- [ ] Imports respect module boundaries; no contract changes without approval.
- [ ] Docs/README/module README updated if behaviour or commands changed.

## Appendix D — Repo rules text (paste into `CONTRIBUTING.md`)

### D.1 Rules

1. **`main` is sacred:** protected, always deployable. Work on branches; merge via PR with 1 approval + green CI; squash merge.
2. **Branch names:** `feat/<module>-<desc>`, `fix/<module>-<desc>`, `chore/<area>-<desc>`, `docs/<desc>`.
3. **Commits:** Conventional Commits with module scope — `feat(vault): add audio attachments`, `fix(i18n): missing om keys`.
4. **Small PRs:** one task per PR, ideally < 400 changed lines; merge small green changes frequently during parallel work.
5. **Ownership:** stay inside your module folder; to change another module, ask its owner (CODEOWNERS) or open a PR for them to review.
6. **Contract lock [LOCKED]:** `packages/contracts`, `packages/crypto` public API, `globals.css` tokens, Prisma schema, module `index.ts` APIs → change only with approval from all owners, in a dedicated PR.
7. **UI:** only `@bruh/ui` components and design tokens; no raw colors; icon + label for primary actions; 48 px targets; test light + dark.
8. **i18n:** no hard-coded user-facing text; add keys to `en`, `am`, `om` in the same PR; follow `docs/i18n-glossary.md`; no string concatenation.
9. **Security & privacy:** no vault plaintext in storage, logs, analytics, or network; assistant/transcription network use only through the disclosed explicit-consent path; Web Crypto only; `crypto.getRandomValues` only; no third-party scripts/fonts/CDNs; no secrets in git.
10. **Survivor modules never create URLs:** no `next/link`, `router.push`, or `history.pushState` in survivor modules.
11. **Reviews should be prompt** during parallel work; reviewer runs the branch if UI changed.
12. **When stuck after a reasonable self-directed timebox**, ask in the team chat.

### D.2 PR template (`.github/pull_request_template.md`)

```markdown
## What & why

<!-- one or two sentences; link the issue: Closes #12 -->

## Module(s)

<!-- e.g. vault, i18n -->

## Screenshots (UI changes)

|       | en  | am  | om  |
| ----- | --- | --- | --- |
| Light |     |     |     |
| Dark  |     |     |     |

## Checklist

- [ ] Acceptance criteria met
- [ ] lint / typecheck / test / i18n:check pass
- [ ] Strings added in en, am, om (drafts listed in _review.json)
- [ ] Uses @bruh/ui + tokens only; checked light & dark
- [ ] Works offline (survivor features)
- [ ] No plaintext persisted/sent; no console.log
- [ ] No contract change (or approved by all owners)
```

## Appendix E — Test matrix

### E.1 Crypto & vault unit tests (`packages/crypto`, `modules/vault/lib`)

- [ ] `deriveKek` deterministic for same PIN/salt; different salt → different key.
- [ ] `wrapDek`/`unwrapDek` round-trip; wrong KEK → throws.
- [ ] `encryptJson`/`decryptJson` round-trip; IV unique across 1,000 encryptions; tampered ciphertext → throws (GCM auth).
- [ ] `encryptBlob`/`decryptBlob` round-trip for a 2 MB buffer.
- [ ] `nextChainHash`/`verifyChain`: valid chain passes; edited, deleted, or reordered record fails **when the original chain head is available**. Document that rollback detection requires an independently preserved chain head.
- [ ] `tryUnlock`: real → `'real'`; duress → `'duress'` and afterwards real → `'none'`; wrong → `'none'`.
- [ ] Backup export → import into an empty DB → identical decrypted entries.
- [ ] `encryptForOrg`/`decryptFromSurvivor` round-trip; other org's key fails.

### E.2 Manual / E2E acceptance matrix (run on a real Android phone, production build)

| #   | Scenario                                  | Expected                                                                                                  |
| --- | ----------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| 1   | Open app fresh                            | Disguise expense app with seeded data; neutral title/icon                                                 |
| 2   | Add a normal expense                      | Saved and listed                                                                                          |
| 3   | Hidden setup gesture → set PINs           | Vault created, lands in vault home                                                                        |
| 4   | Lock → real PIN + long-press Save         | Vault opens                                                                                               |
| 5   | Add entry with text + photo + audio       | Saved; integrity ✓; IndexedDB payloads are ciphertext and metadata exposure matches the documented design |
| 6   | Switch en → am → om mid-edit              | Instant, draft preserved, Ethiopic font correct                                                           |
| 7   | Toggle dark/light                         | All screens correct                                                                                       |
| 8   | Quick Exit                                | Neutral site; Back doesn't return to vault                                                                |
| 9   | Switch to another app and back            | Vault locked, disguise shown                                                                              |
| 10  | Wrong PIN                                 | Becomes an expense, no error                                                                              |
| 11  | Duress PIN                                | Decoy vault; real PIN no longer works; real data gone                                                     |
| 12  | Airplane mode → reload                    | Disguise, vault, triage, assistant fallback all work                                                      |
| 13  | Triage "not safe"                         | 991 in ≤ 2 taps, tap-to-call opens dialer                                                                 |
| 14  | Triage legal + Oromia                     | Verified legal services for Oromia/national                                                               |
| 15  | Assistant (online) emergency phrase in am | 991 card + disclaimer                                                                                     |
| 16  | Assistant with AI service stopped         | Fallback answer ≤ 3 s                                                                                     |
| 17  | Coded SMS                                 | SMS app opens with benign phrase                                                                          |
| 18  | Export backup → clear site data → import  | Entries restored, chain verifies                                                                          |
| 19  | Readable summary in am                    | Correct text, hashes, dates                                                                               |
| 20  | Delete everything                         | Back to fresh disguise; no records/settings left                                                          |

### E.3 Device/browser matrix

| Device                       | Browser          | Install | Offline | Notes             |
| ---------------------------- | ---------------- | ------- | ------- | ----------------- |
| Low-end Android (2–3 GB RAM) | Chrome           | ☐       | ☐       | primary target    |
| Mid Android                  | Samsung Internet | ☐       | ☐       |                   |
| iPhone (iOS 16.4+)           | Safari           | ☐       | ☐       | best-effort       |
| Laptop                       | Chrome/Firefox   | ☐       | ☐       | judges may try it |

## Appendix F — Live demo script

1. "This is Hiwot's phone. Her husband checks it." → open **Birr Notes**, add a coffee expense (it's a real app).
2. Type a wrong code + long-press Save → it's just an expense. ("Nothing to find.")
3. Type the real PIN + long-press → vault opens. Show **Quick Exit** button.
4. Add an entry in **Amharic** with a photo → show integrity ✓ → switch to **Afaan Oromoo** and English instantly.
5. **Airplane mode on.** Triage: "Not safe?" → no; "Legal help" → Oromia → EWLA card, tap Call.
6. Ask the assistant (offline fallback) "Where can I get free legal help?" → answer + disclaimer + resource.
7. Back online: show DevTools/IndexedDB screenshot slide: encrypted payloads and the documented metadata boundary. Export the evidence summary with hashes and chain-head information.
8. "Her husband grabs the phone and demands the code" → lock → enter **duress PIN** → convincing decoy; real data crypto-shredded.
9. Tap **Quick Exit** → Google; press Back → not the vault.
10. (If built) Referral: send an encrypted referral to EWLA → partner portal decrypts it in the browser.

## Appendix G — Track B bootstrap (restricted-setup path)

1. `git clone <repo> && cd <repo> && corepack enable`
2. `pnpm dlx shadcn@latest init` → Next.js (Monorepo) → move to root if needed → rename scope to `@bruh` → `pnpm install`.
3. Copy prepared non-code assets: `.editorconfig`, `.gitattributes`, `.gitignore`, `.prettierrc`, `commitlint.config.mjs`, `CONTRIBUTING.md`, PR template, CODEOWNERS, `docs/*`, `data/*`, fonts, `globals.css` token values, i18n JSON files _(only if organizers allow prepared docs/datasets/design assets)_.
4. `pnpm add -Dw prettier prettier-plugin-tailwindcss husky lint-staged @commitlint/cli @commitlint/config-conventional && pnpm exec husky init` → hooks per Phase 1.6.
5. Create `packages/{contracts,crypto,i18n,db}` with `package.json` + `src/index.ts`; add to `apps/web` deps + `transpilePackages`.
6. `pnpm --filter web add next-themes next-intl zustand dexie` → ThemeProvider + LocaleProvider (Phases 3.3, 4.3).
7. If the backend track is enabled: `docker-compose.yml` with `db` service → `docker compose up -d db` → Prisma init + `Resource` model + migrate + seed. For the offline core, prioritize the static resource snapshot instead.
8. `app/page.tsx` → `SurvivorApp` state machine + module skeleton folders with placeholder `index.ts`.
9. Push to `main`, enable branch protection, everyone pulls and starts Phase 9. CI, Serwist, Dockerfiles, and CSP can be added by R1 in parallel while the other lanes begin feature work.

## Appendix H — Risk register

| Risk                                           | Likelihood | Impact              | Mitigation                                                                   | Owner |
| ---------------------------------------------- | ---------- | ------------------- | ---------------------------------------------------------------------------- | ----- |
| Venue Wi-Fi down                               | High       | High                | Offline-first app, hotspot, pre-pulled images, local stack                   | R1    |
| Scope creep                                    | High       | High                | MoSCoW strictly; Could items only after Must merged                          | ALL   |
| Merge conflicts                                | Medium     | Medium              | Module folders, namespaced i18n files, frequent small merges, contract lock  | R1    |
| Poor Amharic/Oromo AI quality                  | High       | Medium              | Curated snippets + keyword fallback; no generation                           | R3    |
| Wrong/outdated phone numbers                   | Medium     | **Critical** (harm) | Verification required; unverified hidden                                     | R4    |
| Service worker caching stale build during demo | Medium     | Medium              | Version SW; "skipWaiting" on deploy; reinstall demo phone after final deploy | R1    |
| iOS PWA quirks (storage eviction, install UX)  | Medium     | Low                 | Android as primary demo; document iOS limits                                 | R2    |
| Docker image too large for AI on PaaS          | Medium     | Low                 | AI profile optional; fallback in client                                      | R3    |
| Burnout before final presentation              | Medium     | Medium              | Protect rest time; team-chosen feature freeze; cut Could scope early         | ALL   |
