# ADR-011: Docker Compose for full-stack development and deployment

- Status: Accepted
- Date: 2026-12-03

## Context

The optional backend architecture includes the Next.js app, PostgreSQL/pgvector, and FastAPI service. The team needs portable development and production deployment over HTTPS.

## Decision

Use Docker Compose for full-stack local development and production deployment. Build deployable images that can run on a VPS or Docker-capable PaaS behind HTTPS.

## Consequences

Service dependencies and environment setup become reproducible. Docker is not required for the offline-first core MVP during early phases. Compose files and image builds must be maintained once the backend expansion begins.
