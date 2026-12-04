# AI service

The full optional FastAPI retrieval service is implemented in the assistant/AI phase. The current `main.py` is intentionally only an infrastructure placeholder with `GET /health` so Docker Compose wiring can be verified without downloading or running the embedding model yet.

## Generated contracts

JSON Schema files for the service-facing contracts are generated in `schemas/` from `@bruh/contracts` using zod's built-in JSON Schema export. Regenerate them after changing assistant, transcription, or directory contracts:

```bash
pnpm --filter @bruh/contracts schema:export
```

The generated files are committed so the Python service does not need Node.js at runtime.
