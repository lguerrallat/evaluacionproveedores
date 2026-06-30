# ADR 001 — SQLite as the initial database engine

**Status**: Accepted  
**Date**: 2026-06-30

## Context

The platform needs a database for MVP development. The team is small, the load is low, and there is no infrastructure team to manage a database server.

## Decision

Use SQLite via Prisma ORM for the MVP phase.

## Consequences

**Positive**
- Zero infrastructure: database is a single file, runs in process.
- Prisma abstracts the engine — switching to PostgreSQL requires only one line change in `prisma.config.ts` and a new `DATABASE_URL`.
- Migration history is preserved across the switch.

**Negative**
- No concurrent writes at scale.
- No full-text search (acceptable at MVP stage).

## Migration path

When the platform grows beyond a single deployment or needs concurrent write access, change `provider = "sqlite"` to `provider = "postgresql"` in `schema.prisma`, update `DATABASE_URL`, and run `prisma migrate deploy`.
