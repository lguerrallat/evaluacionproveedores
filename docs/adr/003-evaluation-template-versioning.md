# ADR 003 — Versioned EvaluationTemplate instead of mutable questions

**Status**: Accepted  
**Date**: 2026-06-30

## Context

Evaluation questions will evolve over time. If we mutate existing questions, historical responses become uninterpretable — we lose what was actually asked.

## Decision

`EvaluationTemplate` carries a `version` integer. Creating a new set of questions means creating a new `EvaluationTemplate` record (version++) rather than updating the existing one. Old evaluations retain their reference to the template version they were completed against.

## Consequences

**Positive**
- Historical responses are always interpretable.
- Auditability is built into the schema.
- Rolling back to a previous question set is trivial.

**Negative**
- "Current" template must be tracked explicitly (via `isActive` flag).
- UI must be careful not to show new templates for in-progress evaluations.

## Future

Add a `parentId` field to `EvaluationTemplate` to model the version chain explicitly, enabling diff views between versions.
