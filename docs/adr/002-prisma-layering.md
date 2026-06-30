# ADR 002 — Strict layering: repositories own all Prisma access

**Status**: Accepted  
**Date**: 2026-06-30

## Context

Without a boundary, Prisma queries end up scattered across route handlers, server components, and services. This makes the codebase hard to test and the database hard to swap.

## Decision

Only files inside `repositories/` may import from `lib/prisma` or `lib/generated/prisma`. Services call repositories. Route handlers call services. Server Components may call services or repositories directly — never Prisma.

## Consequences

**Positive**
- A single refactor point when the database changes.
- Services are pure business logic — testable without a database.
- Queries are co-located and easy to audit.

**Negative**
- One extra indirection layer for trivial operations.
- Developers must follow the rule consciously (no automated enforcement yet).

## Future

Add an ESLint rule that bans `@prisma/client` and `lib/generated/prisma` imports outside of `repositories/` and `lib/prisma.ts`.
