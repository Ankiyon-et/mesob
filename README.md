# Bruh Enat — mesob

An offline-first, privacy-preserving progressive web app for GBV survivors in Ethiopia: secure personal documentation and access to verified support — disguised as an ordinary expense tracker so it stays safe on a shared or monitored phone.

**Live demo:** <https://mesob-web.onrender.com> (free tier — first load can take ~1 min while the services wake)

**Partner portal:** <https://mesob-web.onrender.com/partner/login> (demo org: `demo@example.org` / `demo-password`)

## Demo video

<video src="https://github.com/Ankiyon-et/mesob/raw/main/docs/demo.mp4" controls muted width="480"></video>

If the player doesn't render, [watch or download the video](docs/demo.mp4).

## Opening the real app

The disguise is the point — the app only reveals itself through a hidden gesture:

1. Open the expense tracker → **Settings → About**
2. **Tap the app name 5 times quickly** — the PIN screen appears
3. On first run you set **two PINs**: a real PIN and a duress PIN
   - Real PIN → opens the encrypted vault
   - Duress PIN → crypto-shreds the vault (never enter it unless testing the wipe)
   - Any other wrong PIN → opens a plausible decoy expense app
4. **Esc Esc** (or the exit button on mobile) → instant quick-exit redirect

## Features

- **Disguise shell** — a fully working expense tracker (with Ethiopian calendar) that hides the real app
- **Dual-PIN access** — duress PIN destroys keys; wrong PINs open a decoy; progressive delay + auto-lock
- **Encrypted vault** — chain-verified evidence entries (text, photo, audio), integrity badge, everything encrypted on-device with Web Crypto + IndexedDB
- **Curated assistant** — retrieval-only answers from verified snippets; emergency questions short-circuit to 991/907; on-device fallback when offline
- **Triage + directory** — 3-question flow to verified support resources (EWLA, AWSAD, one-stop centers)
- **End-to-end encrypted referrals** — survivors pick entries, see the exact plaintext preview, encrypt in-browser, and get a case code; partner orgs decrypt in _their_ browser — the server only ever stores ciphertext
- **Allies + coded SMS** — trusted contacts and editable coded phrases (`sms:` intents, nothing sent automatically)
- **Safety plan** — guided 5-step plan stored encrypted
- **Quick exit** — double-Escape / button wipes context and redirects to a neutral site
- **Offline PWA** — installable, service-worker cached, works in airplane mode
- **i18n** — English, Amharic, Afaan Oromoo (Tigrinya-ready)

## Deployment

Deployed free-tier on [Render](https://render.com) via the [`render.yaml`](render.yaml) blueprint:

| Service     | What                                              |
| ----------- | ------------------------------------------------- |
| `mesob-web` | Next.js PWA (Docker, standalone)                  |
| `mesob-ai`  | FastAPI assistant — lite image, keyword retrieval |
| `mesob-db`  | Managed Postgres 17 + `pgvector`                  |

Full stack (pgvector embeddings, telegram bot, caddy HTTPS): `docker compose --profile full up --build`. See [docs/deploy-render.md](docs/deploy-render.md).

## Repository layout

```text
apps/web/             Next.js 16 PWA — survivor app, partner portal, API routes
packages/contracts/   Shared zod contracts and inferred types
packages/crypto/      Web Crypto helpers (AES-GCM vault, org ECDH)
packages/db/          Prisma schema, migrations, seeds, offline snapshot
packages/i18n/        Message catalogs and validation
packages/ui/          Shared design-system package
services/ai/          FastAPI grounding assistant (pgvector + keyword fallback)
services/telegram/    Zero-dependency Telegram bot (basic-phone fallback)
data/resources/       Verified support-resource source data
data/knowledge/       Curated assistant answer snippets
docker/               Dockerfiles and container build assets
docs/                 Specification, roadmap, ADRs, deploy + demo docs
```

## Documentation

- [Project specification](docs/SPEC.md) — product, safety, architecture, and scope source of truth
- [Development roadmap](docs/ROADMAP.md) — phased implementation plan and acceptance criteria
- [Implementation status](STATUS.md) — current progress and verification state
- [Deploying to Render](docs/deploy-render.md) — blueprint, free-tier notes, paid upgrade path
- [Contributing guide](CONTRIBUTING.md) — branching, review, privacy, UI, and i18n rules
- [Architecture decisions](docs/adr/) — decision register and ADR stubs
- [Design system](docs/design-system.md) — tokens, themes, fonts, components, and UI rules
- [Internationalization](docs/i18n.md) — catalogs, locale runtime behavior, validation, and translation review

## Prerequisites

- Node.js **24.x** (`.nvmrc` contains `24`)
- pnpm **11.29.0** (pinned by the root `packageManager` field)
- Git
- Docker Compose v2.24 or newer, only needed for the backend/database stack

If Corepack cannot write to the system Node.js directory, install pnpm at user level instead:

```bash
npm install --global pnpm@11.29.0
```

## Core quick start

```bash
pnpm install
pnpm dev
```

Open the local URL printed by Next.js, normally <http://localhost:3000>. If port 3000 is occupied, run the web app on another port:

```bash
pnpm --filter web exec next dev -p 3100
```

Useful verification commands:

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm format:check
```

## Backend quick start

Copy the example environment file first. For any real deployment, replace the placeholder partner secret with a generated random value; never commit the real `.env`.

```bash
cp .env.example .env
```

### Mode 1: database in Docker, app on the host

```bash
docker compose up -d db
pnpm db:migrate
pnpm db:seed
pnpm db:snapshot
pnpm dev
```

### Mode 2: database + AI service in Docker, app on the host

```bash
docker compose --profile ai up -d
pnpm db:migrate
pnpm db:seed
pnpm dev
```

### Mode 3: production-like full stack

Builds the web image, starts Postgres and the AI service, runs migrations/seeds once, and serves the app on port 3000:

```bash
docker compose --profile full up --build
```

Check the health endpoint:

```bash
curl http://localhost:3000/api/health
```

For a deployment-like override with automatic HTTPS through Caddy, set `DOMAIN` and use both compose files:

```bash
DOMAIN=your.domain.example docker compose --profile full -f docker-compose.yml -f docker-compose.prod.yml up --build
```

The production override does not expose the Postgres port and restarts long-running services automatically.

## HTTPS rule for phone testing

`http://localhost` on the laptop is treated as a secure context, so service workers and Web Crypto can work there. Opening `http://192.168.x.x` on a phone is **not** a secure context, so service workers and `crypto.subtle` may be unavailable.

For phone testing use one of these instead:

- the deployed HTTPS URL (<https://mesob-web.onrender.com>)
- `cloudflared tunnel --url http://localhost:3000`
- `ngrok http 3000`
- Chrome remote debugging with USB/port forwarding through `chrome://inspect`, which makes the phone use a localhost-forwarded address

## Scripts

| Command             | Purpose                                                          |
| ------------------- | ---------------------------------------------------------------- |
| `pnpm dev`          | Start workspace development servers through Turborepo            |
| `pnpm build`        | Build all buildable workspace packages/apps                      |
| `pnpm lint`         | Run ESLint across the workspace                                  |
| `pnpm typecheck`    | Generate Next.js route types and run TypeScript checks           |
| `pnpm test`         | Run Vitest unit tests                                            |
| `pnpm format`       | Format the repository with Prettier                              |
| `pnpm format:check` | Check Prettier formatting                                        |
| `pnpm i18n:check`   | Validate locale catalog keys, empty values, and ICU placeholders |
| `pnpm e2e`          | Run Playwright end-to-end tests (requires browser binaries)      |
| `pnpm db:migrate`   | Apply Prisma migrations to the local PostgreSQL database         |
| `pnpm db:seed`      | Seed resources and knowledge snippets from YAML data             |
| `pnpm db:snapshot`  | Generate the offline resource snapshot used by the web app       |
| `pnpm db:studio`    | Open Prisma Studio for the local database                        |

## Continuous integration

GitHub Actions runs formatting, i18n validation, Prisma generation/migrations, lint, typecheck, unit tests, and production build for the web workspace. A parallel AI job runs Ruff and pytest, and pushes to `main`/`dev` also validate the production web Docker build. Branch-protection required checks still need to be enabled by a repository administrator.
