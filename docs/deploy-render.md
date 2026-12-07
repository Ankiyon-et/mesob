# Deploying to Render

The repo ships a Blueprint (`render.yaml`) that provisions the whole stack:

| Service        | Type              | Plan     | Purpose                                       |
| -------------- | ----------------- | -------- | --------------------------------------------- |
| mesob-web      | web (Docker)      | starter  | Next.js PWA, health check at `/api/health`    |
| mesob-ai       | private service   | standard | FastAPI grounding assistant (internal only)   |
| mesob-db       | managed Postgres  | free*    | Postgres 17; migration enables `pgvector`     |
| mesob-migrate  | cron job          | starter  | `prisma migrate deploy` + seed (run manually) |
| mesob-telegram | background worker | starter  | Telegram bot (needs `TELEGRAM_BOT_TOKEN`)     |

\* Free Postgres on Render expires after 30 days. For anything real, upgrade the
plan (basic-256mb or higher) or recreate the database before it expires.

## Minimal / cheapest deployment

`mesob-web` + `mesob-db` are enough — the assistant falls back to on-device
keyword matching without `mesob-ai`. To deploy only those, delete the
`mesob-ai` and `mesob-telegram` service blocks from `render.yaml` and drop the
`AI_SERVICE_URL` env var from `mesob-web`. (`mesob-ai` uses torch +
sentence-transformers, which is why it needs the `standard` plan ~2 GB RAM.)

## Steps

1. **Push the deploy files to GitHub.** `render.yaml`, `docker/migrate.Dockerfile`,
   and the updated `services/ai/Dockerfile` / `docker-compose.yml` must be on the
   branch you deploy (e.g. `dev`).

2. **Create a Render account** at <https://render.com> and connect your GitHub.

3. **New → Blueprint.** Pick `Ankiyon-et/mesob`, choose branch `dev`, and Apply.
   Render reads `render.yaml` and creates all five resources.
   (`PARTNER_AUTH_SECRET` and `AI_ADMIN_SECRET` are auto-generated.)

4. **Wait for builds.** `mesob-web` takes ~5–10 min; `mesob-ai` can take 15–25 min
   on the first build (torch is large). `mesob-telegram` will crash-loop until you
   set `TELEGRAM_BOT_TOKEN` — set it under the service's Environment tab, or delete
   the service if you don't need the bot.

5. **Run migrations + seed.** Dashboard → `mesob-migrate` → **Trigger run**.
   Check the job logs for `Applying migration ...` and seed output. Re-running is
   safe — migrations and seed are idempotent.

6. **Index assistant embeddings (once, and after knowledge changes).**
   The seeded knowledge snippets have no vectors yet. From the `mesob-web`
   service open **Shell** and run:

   ```sh
   wget -qO- --post-data='' \
     --header="x-admin-secret: <AI_ADMIN_SECRET value>" \
     http://mesob-ai:8000/admin/reindex
   ```

   Copy `AI_ADMIN_SECRET` from the `mesob-ai` service's Environment tab.

7. **Verify.** Open `https://mesob-web.onrender.com` — the expense-tracker
   disguise should load. `https://mesob-web.onrender.com/api/health` returns env
   status. `https://mesob-web.onrender.com/api/resources` serves the directory
   once step 5 has run.

## Env-var notes

- `NEXT_PUBLIC_QUICK_EXIT_URL` is inlined at build time and defaults to
  `https://www.google.com` (code fallback). To change it, edit the value in
  `apps/web` before building — runtime env vars are not visible inside the
  Docker build.
- All services and the database must be in the same Render region for internal
  networking (`http://mesob-ai:8000` and the internal `DATABASE_URL`). Blueprints
  use your workspace default region for everything, so this is automatic.
- `org-private-key.json` at the repo root is passphrase-encrypted but is still a
  committed private-key artifact — it gets copied into the `mesob-migrate`,
  `mesob-ai`, and `mesob-telegram` build contexts (`COPY . .`). Consider removing
  it from git before going live.
