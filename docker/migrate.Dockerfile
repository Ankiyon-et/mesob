# syntax=docker/dockerfile:1
#
# One-shot job image: applies Prisma migrations and seeds the database.
# Used by the `mesob-migrate` cron job in render.yaml (triggered manually
# from the Render dashboard after the database is provisioned).

FROM node:24-alpine AS base
RUN apk add --no-cache libc6-compat && corepack enable
WORKDIR /app
ENV HUSKY=0 NEXT_TELEMETRY_DISABLED=1

FROM base AS pruner
COPY . .
RUN TURBO_TELEMETRY_DISABLED=1 pnpm dlx turbo@2.11.13 prune @bruh/db --docker

FROM base AS runner
COPY --from=pruner /app/out/json/ .
RUN pnpm install --frozen-lockfile
COPY --from=pruner /app/out/full/ .
COPY packages/config ./packages/config
COPY data ./data
RUN pnpm --filter @bruh/db generate
CMD ["sh", "-c", "pnpm --filter @bruh/db migrate:deploy && pnpm --filter @bruh/db seed"]
