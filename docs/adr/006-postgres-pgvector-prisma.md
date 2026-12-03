# ADR-006: PostgreSQL 17, pgvector, and Prisma for backend expansion

- Status: Accepted
- Date: 2026-12-03

## Context

The optional backend track needs structured resource/referral data and vector retrieval for the grounded assistant. The team is familiar with Prisma and wants reproducible migrations.

## Decision

Use PostgreSQL 17 with the pgvector extension and Prisma ORM when the backend expansion is enabled. Commit Prisma migrations and seed scripts.

## Consequences

The backend can store operational data and support retrieval quality evaluation. This database is not required for the offline survivor core. Because referrals are end-to-end encrypted, the database must store ciphertext only for survivor-referral payloads.
