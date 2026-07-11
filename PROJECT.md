# EvaluacionProveedores — Project Reference

## 1. Vision

EvaluacionProveedores is an internal platform for structured supplier evaluation. It provides a systematic way to assess and track supplier performance across projects and time periods, producing historical records, metrics, and reports that inform procurement decisions.

The platform is designed to coexist with — not replace — master data systems. In a future phase, master data (projects, people, suppliers, roles) will be synchronized from SharePoint via Microsoft Graph. The application will own only what it creates: evaluations, responses, and the analytical layer built on top of them.

---

## 2. Business Objectives

| Objective | Description |
|---|---|
| Structured evaluation | Replace ad-hoc supplier feedback with a versioned, question-driven process |
| Historical tracking | Maintain an immutable evaluation record over time for auditing and trend analysis |
| Metrics & dashboards | Aggregate scores and surface insights per supplier, project, and period |
| AI-assisted queries | (Future) Allow stakeholders to query historical data in natural language via RAG |

---

## 3. Technical Architecture

### 3.1 Layered architecture

```
┌─────────────────────────────────┐
│         Next.js App Router      │  Routing, pages, layouts, route handlers
├─────────────────────────────────┤
│           Services              │  Business logic, validation, orchestration
├─────────────────────────────────┤
│         Repositories            │  Data access — all Prisma queries live here
├─────────────────────────────────┤
│         Prisma ORM              │  Schema, migrations, generated types
├─────────────────────────────────┤
│       SQLite (dev/MVP)          │  Local file-based database
└─────────────────────────────────┘
```

**Why this layering?**

- `app/` stays thin — it handles HTTP concerns only (request parsing, response shaping).
- `services/` owns every rule about *what is allowed*. When SharePoint sync arrives, services absorb the orchestration without touching the API layer.
- `repositories/` is the only code that knows Prisma exists. Swapping the database (SQLite → PostgreSQL) touches only this layer.
- `types/` provides a single source of truth for domain types shared across all layers.

### 3.2 Data flow

```
HTTP Request
    → app/api/[resource]/route.ts       (parse, validate input)
    → services/[resource].service.ts    (business logic, authorization)
    → repositories/[resource].repo.ts   (Prisma query)
    → prisma/schema.prisma              (model)
    → SQLite file
```

Server Components can call services or repositories directly — they do not need to go through Route Handlers.

### 3.3 Planned future integrations (NOT in this phase)

| System | Purpose | Integration point |
|---|---|---|
| Microsoft Graph | Read master data from SharePoint | New `services/sync/` module |
| Claude AI + RAG | Natural language queries over historical data | New `services/ai/` module |

These are not stubs, not skeletons, not empty files. They do not exist yet. They will be added when the corresponding sprint begins.

---

## 4. Technology Stack

| Layer | Technology | Rationale |
|---|---|---|
| Framework | Next.js 16 (App Router) | Full-stack React with built-in server components and route handlers |
| Language | TypeScript (strict) | Type safety across all layers; Prisma generates types from schema |
| Styling | Tailwind CSS 4 | Utility-first, zero-config purge, consistent design tokens |
| ORM | Prisma | Type-safe queries, auto-generated migrations, first-class SQLite support |
| Database (MVP) | SQLite | Zero-infrastructure, file-based, sufficient for internal MVP at low concurrency |
| Runtime | Node.js (via Next.js) | Consistent with the JS/TS ecosystem; server components run on Node |

**SQLite → PostgreSQL migration path**: Prisma makes this a one-line change in `schema.prisma` (`provider = "postgresql"`) plus a new `DATABASE_URL`. No application code changes.

---

## 5. Folder Structure

```
/
├── app/                          # Next.js App Router (routing only)
│   ├── api/                      # Route Handlers (HTTP API)
│   │   └── [resource]/
│   │       └── route.ts
│   ├── layout.tsx                # Root layout
│   └── page.tsx                  # Root page
│
├── components/                   # Shared React components
│   └── ui/                       # Primitive components (button, input, etc.)
│
├── hooks/                        # Custom React hooks
│
├── lib/                          # Infrastructure and shared utilities
│   ├── prisma.ts                 # Prisma client singleton
│   └── utils.ts                  # General-purpose helpers
│
├── repositories/                 # Data access layer — Prisma queries only
│   ├── evaluation.repo.ts
│   ├── project.repo.ts
│   ├── supplier.repo.ts
│   └── person.repo.ts
│
├── services/                     # Business logic layer
│   ├── evaluation.service.ts
│   └── period.service.ts
│
├── types/                        # Domain types and interfaces
│   ├── index.ts                  # Re-exports
│   └── evaluation.types.ts
│
├── prisma/                       # Prisma schema and migrations
│   ├── schema.prisma
│   └── migrations/
│
├── docs/                         # Architecture Decision Records (ADRs)
│   └── adr/
│
├── public/                       # Static assets
├── PROJECT.md                    # This file
├── CLAUDE.md                     # Claude development guidelines
└── .env.local                    # Local environment variables (gitignored)
```

**Conventions:**
- `app/` holds only routing files (`page.tsx`, `layout.tsx`, `route.ts`, `loading.tsx`, `error.tsx`).
- Non-routing code colocated inside `app/` uses the `_folder` prefix per Next.js convention.
- Server Components import from `repositories/` or `services/` directly.
- Client Components import only from `hooks/` and `components/`.

---

## 6. Database Design

### Core entities

| Entity | Owns | Key fields |
|---|---|---|
| `Project` | Reference data (future: SharePoint) | name, code, externalId |
| `Supplier` | Reference data (future: SharePoint) | name, code, externalId |
| `Person` | Reference data (future: SharePoint/AD) | name, email, role, seniority, externalId |
| `EvaluationPeriod` | Time windows | name, startDate, endDate |
| `EvaluationTemplate` | Question sets (versioned) | name, version, questions |
| `EvaluationQuestion` | Individual questions | text, type, weight, order |
| `Evaluation` | A completed evaluation event | project, supplier, period, evaluator, status, score |
| `EvaluationResponse` | A single question's answer | evaluation, question, value, numericValue |

### Design principles

- `externalId` on `Project`, `Supplier`, and `Person` is reserved for future SharePoint sync. It is nullable now; a sync job will populate it later.
- `EvaluationTemplate` is versioned. A new version creates a new record rather than mutating existing questions, preserving historical response integrity.
- `EvaluationQuestion.type` drives UI rendering and response parsing: `SCALE`, `TEXT`, `BOOLEAN`, `SELECT`.
- `Evaluation.score` is a denormalized computed field populated on submission. It enables fast aggregation without re-reading all responses.
- `EvaluationResponse.value` is stored as `String` (with a parallel `numericValue Float?`), keeping the schema flexible as question types evolve.
- The unique constraint `[projectId, supplierId, periodId, evaluatorId]` on `Evaluation` prevents double-submission.

---

## 7. Development Roadmap

### Sprint 0 — Foundation (current)
- [x] Project structure and documentation
- [x] Prisma + SQLite configured
- [x] Initial schema designed and migrated
- [x] Folder architecture established

### Sprint 1 — Core API
- [ ] Repository layer for all entities
- [ ] Service layer with business rules
- [ ] Route Handlers for CRUD operations
- [ ] Input validation (zod)

### Sprint 2 — Evaluation UI
- [x] Evaluation matrix (interactive table, per-evaluator view)
- [x] Auto-save on every change (500 ms debounce, save indicator)
- [x] Submission workflow (DRAFT → SUBMITTED with weighted score)
- [x] Validation UX: name-list banner, auto-scroll to first incomplete row, red left-border on `<td>` (note: `border-left` on `<tr>` is silently ignored in `border-collapse:collapse` — the border must be on the first `<td>`); the evaluate page uses `h-screen flex flex-col` so the table wrapper is a real bounded scroll container — `thead` sticks at `top-0` inside it and `scrollToRow` scrolls the wrapper element directly
- [x] Per-row status badge (✓ Enviado / ✓ Completo / ⚠ Pendiente)
- [x] Finish button disabled (visually) until all required rows are complete
- [ ] Period management

### Sprint 3 — Executive Dashboard (MVP)
- [x] KPI cards: Total Projects, Total Suppliers, Total Consultants, Completed Evaluations, Average Score
- [x] Summary table: average score by Supplier (sorted by score desc)
- [x] Summary table: average score by Project (sorted by score desc)
- [x] Summary table: average score by Seniority
- [x] Summary table: average score by Question (ordered by question sequence)
- [x] All data from SQLite via repository → service → Server Component (no client-side computation)
- [x] Empty state handling for each table (shown until evaluations are submitted)
- [x] Extension point footer for charts, filters, SharePoint, AI insights
- [x] Dashboard link from home page

**New services and repositories:**
- `repositories/dashboard.repo.ts` — `getDashboardKpis`, `getAvgScoreBySupplier`, `getAvgScoreByProject`, `getAvgScoreBySeniority`, `getAvgScoreByQuestion`
- `services/dashboard.service.ts` — `getDashboardData` (parallel fetch, returns `DashboardData`)
- `types/dashboard.types.ts` — `DashboardKpis`, `SupplierScore`, `ProjectScore`, `SeniorityScore`, `QuestionScore`, `DashboardData`
- `app/dashboard/_components/kpi-card.tsx` — KPI card (highlight variant for average score)
- `app/dashboard/_components/score-table.tsx` — generic sortable table (title, columns, rows, emptyMessage)

**Dashboard roadmap (extension points):**
- Filter by `EvaluationPeriod` — add `periodId` param to all repo queries
- Historical trends — add `period` to `SupplierScore` / `ProjectScore` and plot over time
- SharePoint sync — when master data lands, project/supplier names automatically reflect updates
- AI insights — feed `DashboardData` into a Claude prompt for natural language executive summary
- Charts — `bySupplier` and `byProject` are chart-ready (sorted array); swap `ScoreTable` for a bar chart component

### Sprint 4 — SharePoint Integration
- [ ] Microsoft Graph connector
- [ ] Sync service for master data
- [ ] Conflict resolution strategy

### Sprint 5 — AI Assistant
- [ ] RAG pipeline over SQLite + SharePoint
- [ ] Claude integration for natural language queries

---

## 8. Coding Standards

### TypeScript
- `strict: true` — no exceptions.
- Prefer `type` over `interface` for domain shapes; use `interface` only for extension-oriented contracts.
- No `any`. Use `unknown` at boundaries and narrow explicitly.
- Prisma-generated types are the source of truth for database shapes. Do not redeclare them — augment with `Pick`, `Omit`, `Partial` as needed.

### File naming
- Files: `kebab-case.ts` / `kebab-case.tsx`
- React components: `PascalCase` (the default export name matches the filename)
- Everything else: `camelCase`

### Functions
- Pure functions over classes in services and repositories.
- Async/await everywhere — no `.then()` chains.
- Return `Promise<Result>` shapes rather than throwing for expected failures (future, not enforced yet).

### Comments
- Write no comments by default.
- Only document non-obvious constraints: workarounds, invariants, external system quirks.

### Imports
- Use the `@/` alias (maps to project root, configured in `tsconfig.json`).
- Group: external → internal (services/repos/lib) → types.

---

## 9. Environment Variables

| Variable | Description | Required |
|---|---|---|
| `DATABASE_URL` | Prisma connection string. Default: `file:./prisma/dev.db` | Yes |

Add future variables here as integrations are added. Never commit `.env` files.

---

## 10. Claude Development Guidelines

This section defines how Claude (or any AI assistant) should interact with this codebase.

### Always read first
Before writing any code that touches a file, read it. Do not assume structure from memory.

### Always read the Next.js docs
This project uses Next.js 16 which has breaking API changes. Before writing routing, layout, server component, or route handler code, read the relevant guide in `node_modules/next/dist/docs/`.

### Layering rules (non-negotiable)
- Never import Prisma client directly in `app/`. Go through `repositories/`.
- Never write Prisma queries inside `services/`. Delegate to `repositories/`.
- Never implement business logic inside `app/api/` route handlers. Delegate to `services/`.

### Schema changes
- Every schema change requires a new `prisma migrate dev` call.
- Never hand-edit migration SQL files.
- Never run `prisma db push` in place of a migration (destroys migration history).

### What is NOT in scope (do not implement)
- Authentication / authorization
- SharePoint / Microsoft Graph integration
- Claude AI / RAG pipeline
- Excel import/export
- Email notifications

If a future task seems to require one of these, stop and flag it rather than implementing a stub.

### Commit discipline
- One logical change per commit.
- Migration files are always committed together with the schema change that generated them.
