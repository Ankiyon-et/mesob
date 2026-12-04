# syntax=docker/dockerfile:1

FROM node:24-alpine AS base
RUN apk add --no-cache libc6-compat && corepack enable
WORKDIR /app
ENV HUSKY=0 NEXT_TELEMETRY_DISABLED=1

FROM base AS pruner
COPY . .
RUN TURBO_TELEMETRY_DISABLED=1 pnpm dlx turbo@2.11.13 prune web --docker

FROM base AS builder
COPY --from=pruner /app/out/json/ .
RUN pnpm install --frozen-lockfile
COPY --from=pruner /app/out/full/ .
COPY packages/config ./packages/config
COPY data ./data
RUN pnpm --filter @bruh/db generate && TURBO_TELEMETRY_DISABLED=1 pnpm turbo run build --filter=web

FROM builder AS migrator
CMD ["sh", "-c", "pnpm --filter @bruh/db migrate:deploy && pnpm --filter @bruh/db seed"]

FROM node:24-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
RUN addgroup -S app && adduser -S app -G app
COPY --from=builder --chown=app:app /app/apps/web/.next/standalone ./
COPY --from=builder --chown=app:app /app/apps/web/.next/static ./apps/web/.next/static
COPY --from=builder --chown=app:app /app/apps/web/public ./apps/web/public
USER app
EXPOSE 3000
HEALTHCHECK CMD wget -qO- http://127.0.0.1:3000/api/health || exit 1
CMD ["node", "apps/web/server.js"]
