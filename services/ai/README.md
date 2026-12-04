# AI service

Placeholder for the optional FastAPI service. Implementation begins in the assistant/AI phase.

## Generated contracts

JSON Schema files for the service-facing contracts are generated in `schemas/` from `@bruh/contracts` using zod's built-in JSON Schema export. Regenerate them after changing assistant, transcription, or directory contracts:

```bash
pnpm --filter @bruh/contracts schema:export
```

The generated files are committed so the Python service does not need Node.js at runtime.
