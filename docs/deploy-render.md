# Deploying to Render

The repo ships a Blueprint (`render.yaml`). Out of the box it deploys the
**free-tier stack** — no card required:

| Service   | Type             | Plan | Purpose                                   |
| --------- | ---------------- | ---- | ----------------------------------------- |
| mesob-web | web (Docker)     | free | Next.js PWA, health check `/api/health`   |
| mesob-db  | managed Postgres | free | Postgres 17; migration enables `pgvector` |

Everything else — the `mesob-ai` assistant service, `mesob-telegram` bot, and the
`mesob-migrate` job — needs a paid Render account (private services, workers, and
cron jobs are not in the free tier). They're commented out in `render.yaml`;
uncomment them after adding a card.

### Free-tier caveats

- **Postgres expires after 30 days.** Upgrade to basic-256mb+ before then, or
  recreate the database and re-run migrations + seed.
- **Web sleeps after ~15 min idle.** First request after sleep takes ~1 min.
- **No AI service** — the assistant falls back to on-device keyword matching.
- **No migration job** — you run migrations + seed once from your machine (step 4).

## Steps

1. **Push the deploy files to GitHub.** `render.yaml`, `docker/migrate.Dockerfile`,
   and the updated `services/ai/Dockerfile` / `docker-compose.yml` must be on the
   branch you deploy (e.g. `dev`).

2. **Create a Render account** at <https://render.com> and connect your GitHub.

3. **New → Blueprint.** Pick `Ankiyon-et/mesob`, choose branch `dev`, Apply.
   Render creates `mesob-web` and `mesob-db` (no card prompt — both are `free`).
   `PARTNER_AUTH_SECRET` is auto-generated. The web build takes ~5–10 min.

4. **Run migrations + seed from your machine.** In the dashboard open `mesob-db`
   → Info → copy the **External Database URL** (not the internal one). Then in
   the repo:

   ```powershell
   $env:DATABASE_URL="postgresql://mesob:<password>@<host>.render.com/mesob?sslmode=require"
   pnpm --filter @bruh/db migrate:deploy
   pnpm --filter @bruh/db seed
   ```

   (bash: `export DATABASE_URL="..."`. Keep `sslmode=require` — external Render
   Postgres connections require TLS.)

5. **Verify.** Open `https://mesob-web.onrender.com` — the expense-tracker
   disguise should load (first hit may take ~1 min while the instance wakes).
   `/api/health` returns env status; `/api/resources` serves the directory once
   step 4 has run.

## Scaling up later (paid account)

Uncomment the blocks in `render.yaml`, push, and the blueprint adds them:

- `mesob-ai` (private service, `standard` plan — torch + e5-small need ~2 GB).
  Also add `AI_SERVICE_URL=http://mesob-ai:8000` to `mesob-web` env vars. Then
  seed embeddings once — from the `mesob-web` Shell:

  ```sh
  wget -qO- --post-data='' \
    --header="x-admin-secret: <AI_ADMIN_SECRET value>" \
    http://mesob-ai:8000/admin/reindex
  ```

- `mesob-migrate` (cron job) — replaces step 4; trigger runs from the dashboard.
- `mesob-telegram` (worker) — set `TELEGRAM_BOT_TOKEN` or it exits.

## Env-var notes

- `NEXT_PUBLIC_QUICK_EXIT_URL` is inlined at build time and defaults to
  `https://www.google.com` (code fallback). Runtime env vars are not visible
  inside the Docker build.
- Services and the database must be in the same Render region for the internal
  `DATABASE_URL` to work. Blueprints use your workspace default region for
  everything, so this is automatic.
- `org-private-key.json` at the repo root is passphrase-encrypted but is still a
  committed private-key artifact — it gets copied into the `mesob-migrate`,
  `mesob-ai`, and `mesob-telegram` build contexts (`COPY . .`). Consider removing
  it from git before going live.
