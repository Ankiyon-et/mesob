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
- Docker Compose v2, only needed when the optional backend/database phases are enabled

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

The Prisma/Postgres data foundation is implemented. Docker Compose service definitions are part of the next phase, so for now create the local database container directly if it does not already exist:

```bash
docker run --name mesob-db   -e POSTGRES_USER=bruh   -e POSTGRES_PASSWORD=change-me   -e POSTGRES_DB=bruh   -p 5432:5432   -d pgvector/pgvector:pg17
```

Then apply migrations, seed example data, and generate the offline resource snapshot:

```bash
pnpm db:migrate
pnpm db:seed
pnpm db:snapshot
```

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

## Folder map

```text
apps/web/             Next.js app for the survivor PWA, partner portal, and future API routes
packages/config/      Shared TypeScript configuration
packages/contracts/   Shared zod contracts and inferred types
packages/crypto/      Web Crypto helper package
packages/db/          Prisma schema, migrations, client, seeds, and offline snapshot
packages/i18n/        Message catalogs, type-safe exports, and i18n validation
packages/ui/          Shared design-system package
services/ai/          Placeholder for the optional FastAPI assistant service
data/resources/       Verified support-resource source data
data/knowledge/       Curated assistant answer snippets
docker/               Docker assets placeholder
docs/                 Specification, roadmap, ADRs, and project documentation
.github/              CODEOWNERS, pull-request template, and issue templates
```

## Current implementation note

The active integration branch is currently `dev`. `main` should remain protected and deployable; see [CONTRIBUTING.md](CONTRIBUTING.md) for the branch workflow.
