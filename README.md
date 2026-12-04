# mesob

An offline-first, privacy-preserving progressive web app prototype for secure personal documentation and access to verified support resources.

> Working product name: **Hidden Helper**. Working disguise surface name: **Birr Notes**.
> The repository is currently in the foundation phase. The visible app is a neutral placeholder, not the final survivor-facing interface.

## Documentation

- [Project specification](docs/SPEC.md) — product, safety, architecture, and scope source of truth.
- [Development roadmap](docs/ROADMAP.md) — phased implementation plan and acceptance criteria.
- [Implementation status](STATUS.md) — current progress and verification state.
- [Contributing guide](CONTRIBUTING.md) — branching, review, privacy, UI, and i18n rules.
- [Architecture decisions](docs/adr/) — decision register and ADR stubs.
- [GitHub setup checklist](docs/github-setup.md) — repository settings, labels, and project-board setup.
- [Design system](docs/design-system.md) — tokens, themes, fonts, components, and UI rules.
- [Internationalization](docs/i18n.md) — catalogs, locale runtime behavior, validation, and translation review.

## Prerequisites

- Node.js **24.x** (`.nvmrc` contains `24`)
- pnpm **11.29.0** (pinned by the root `packageManager` field)
- Git
- Docker Compose v2.24 or newer, only needed when the optional backend/database phases are enabled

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

This is the normal backend development mode:

```bash
docker compose up -d db
pnpm db:migrate
pnpm db:seed
pnpm db:snapshot
pnpm dev
```

### Mode 2: database + AI service in Docker, app on the host

The current AI container is an infrastructure placeholder with a health endpoint; assistant retrieval is implemented in the later AI phase.

```bash
docker compose --profile ai up -d
pnpm db:migrate
pnpm db:seed
pnpm dev
```

### Mode 3: production-like full stack

This builds the web image, starts Postgres and the AI placeholder, runs migrations/seeds once, and serves the app on port 3000:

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

- a deployed HTTPS URL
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

## Folder map

```text
apps/web/             Next.js app for the survivor PWA, partner portal, and future API routes
packages/config/      Shared TypeScript configuration
packages/contracts/   Shared zod contracts and inferred types
packages/crypto/      Web Crypto helper package
packages/db/          Prisma schema, migrations, client, seeds, and offline snapshot
packages/i18n/        Message catalogs, type-safe exports, and i18n validation
packages/ui/          Shared design-system package
services/ai/          FastAPI assistant placeholder; full retrieval service arrives in Phase 9.7
data/resources/       Verified support-resource source data
data/knowledge/       Curated assistant answer snippets
docker/               Dockerfiles and container build assets
docs/                 Specification, roadmap, ADRs, and project documentation
.github/              CODEOWNERS, templates, and the CI workflow
```

## Current implementation note

The active integration branch is currently `dev`. `main` should remain protected and deployable; see [CONTRIBUTING.md](CONTRIBUTING.md) for the branch workflow.
