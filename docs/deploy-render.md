# Deploying to Render

The repo ships a Blueprint (`render.yaml`). Out of the box it deploys the
**free-tier stack** — no card required:

| Service   | Type             | Plan | Purpose                                         |
| --------- | ---------------- | ---- | ----------------------------------------------- |
| mesob-web | web (Docker)     | free | Next.js PWA, health check `/api/health`         |
| mesob-ai  | web (Docker)     | free | FastAPI assistant — keyword retrieval, no torch |
| mesob-db  | managed Postgres | free | Postgres 17; migration enables `pgvector`       |

`mesob-ai` builds from `services/ai/Dockerfile.lite` (no sentence-transformers),
so it fits the free tier's 512 MB — it answers from the curated knowledge
snippets via keyword overlap, the same quality as the client's offline fallback.

The remaining pieces — the **full** AI service with pgvector embeddings
(`standard` plan, ~2 GB RAM), `mesob-telegram` bot, and `mesob-migrate` job —
need a paid Render account. They're commented out in `render.yaml`; uncomment
after adding a card.

### Free-tier caveats

- **Postgres expires after 30 days.** Upgrade to basic-256mb+ before then, or
  recreate the database and re-run migrations + seed.
- **Web services sleep after ~15 min idle.** First request takes ~1 min to wake;
  the first assist request after `mesob-ai` sleeps may time out and fall back to
  on-device answers — retry works once warm.
- **750 free-instance-hours/month is shared** across free services — two
  sleeping services stay well under it.
- **No migration job** — you run migrations + seed once from your machine (step 4).

## Steps

1. **Push the deploy files to GitHub** (`dev` branch): `render.yaml`,
   `docker/migrate.Dockerfile`, `services/ai/Dockerfile.lite`,
   `services/ai/requirements-lite.txt`, and the updated
   `services/ai/Dockerfile` / `docker-compose.yml`.

2. **Create a Render account** at <https://render.com> and connect your GitHub.

3. **New → Blueprint.** Pick `Ankiyon-et/mesob`, choose branch `dev`, Apply.
   Render creates `mesob-web`, `mesob-ai`, `mesob-db` (all `free` — no card).
   `PARTNER_AUTH_SECRET` is auto-generated. Builds take ~5–10 min.

4. **Run migrations + seed from your machine.** Dashboard → `mesob-db` → Info →
   copy the **External Database URL** (not the internal one). Then in the repo:

   ```powershell
   $env:DATABASE_URL="postgresql://mesob:<password>@<host>.render.com/mesob?sslmode=require"
   pnpm --filter @bruh/db migrate:deploy
   pnpm --filter @bruh/db seed
   ```

   (bash: `export DATABASE_URL="..."`. Keep `sslmode=require` — external Render
   Postgres connections require TLS.)

5. **Check the AI service URL.** Render may assign a different subdomain than
   `https://mesob-ai.onrender.com` (e.g. `mesob-ai-ab12.onrender.com`). Copy the
   real URL from the `mesob-ai` service page, and if it differs, update
   `AI_SERVICE_URL` in the `mesob-web` service's Environment tab.
   `https://<mesob-ai-url>/health` should return `{"status": "ok", ...}`.

6. **Verify.** Open `https://mesob-web.onrender.com` — the expense-tracker
   disguise should load (first hit may take ~1 min while it wakes).
   `/api/health` returns env status; `/api/resources` serves the directory once
   step 4 has run.

## Scaling up later (paid account)

Uncomment the blocks in `render.yaml`, push, and the blueprint adds them:

- **Full `mesob-ai`** (private service, `standard` plan) — delete the free
  `mesob-ai` web service first so the name is free, set `DATABASE_URL`, and add
  `AI_SERVICE_URL=http://mesob-ai:8000` to `mesob-web`. Then seed embeddings
  once — from the `mesob-web` Shell:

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
  committed private-key artifact — it gets copied into `COPY . .` build
  contexts. Consider removing it from git before going live.
