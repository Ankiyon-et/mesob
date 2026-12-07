---
title: mesob-ai
sdk: docker
app_port: 7860
---

Internal grounding-assistant service for the bruh-enat mesob app.
Exposes `/health`, `/assist`, `/admin/reindex`, and `/transcribe` (disabled).

Secrets to configure in Space Settings -> Variables and secrets:

- `DATABASE_URL` — Render Postgres **external** connection URL with `?sslmode=require`
- `AI_ADMIN_SECRET` — shared secret for `POST /admin/reindex`
- `EMBEDDING_MODEL` — optional, defaults to `intfloat/multilingual-e5-small`
