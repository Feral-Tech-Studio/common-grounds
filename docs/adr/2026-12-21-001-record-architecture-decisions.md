---
id: ADR-001
title: Record architecture decisions
status: accepted
date: 2026-12-21
supersedes: []
superseded_by: null
tags: [process, documentation]
---

# ADR-001 — Record architecture decisions

## Context

Common Grounds is a group coffee ordering tool. It features users, per-resource
permissions, guest access by link, a supplier role, a backend, CI/CD and
observability. It will involve many decisions, some with long-lasting
consequences.

We need a lightweight, durable way to record significant decisions next to the
code, readable by anyone browsing the repository and easy to keep up to date.

## Decision

We will record architecture decisions worth documenting as **Architecture
Decision Records** (ADRs): short Markdown files.

### Location and naming

- ADRs live in `docs/adr/`.
- File name: `YYYY-MM-DD-NNN-short-title.md`.
  - The **date** (`YYYY-MM-DD`) keeps files in chronological order.
  - The **number** (`NNN`) is a unique ID for references.
  - The **short title** is lowercase words separated by hyphens.

### Front matter

Every ADR starts with YAML front matter, so tooling can read it:

| Field | Meaning |
|---|---|
| `id` | `ADR-NNN`, matching the file name |
| `title` | Short, imperative or descriptive title |
| `status` | `draft`, `proposed`, `accepted`, `rejected`, `deprecated` or `superseded` |
| `date` | Date the ADR was created (`YYYY-MM-DD`) |
| `supersedes` | IDs of ADRs this one replaces |
| `superseded_by` | ID of the ADR that replaced this one, or `null` |
| `tags` | Free-form labels, such as `domain`, `security`, `infra` |

### Body

Each ADR has these sections:

1. **Context** — the problem, constraints and forces at the time.
2. **Decision** — what we decided, stated clearly.
3. **Alternatives considered** (optional) — the main options rejected, and why,
   when they are relevant.
4. **Consequences** — what becomes easier, what becomes harder, and the risks.
5. **History** (optional) — a dated entry for a change made after acceptance,
   only when the change needs explaining.

A template is kept at `docs/adr/Template.md`.

### Lifecycle and editing rules

- **Draft:** it is still being written.
- **Proposed:** it is ready for review.
- **Accepted:** it is edited only to correct, clarify or refine the same
  decision; a different decision needs a new ADR.
- **Rejected:** it was drafted or proposed but not adopted. It is kept for its reasoning.
- **Superseded:** a newer ADR replaced it; the new one lists it in `supersedes`,
  and it points back in `superseded_by`.
- **Deprecated:** the decision no longer applies and nothing replaces it.

Rejecting or deprecating an ADR requires a justification, written in that ADR; a
superseding ADR gives it in its own Context.

## Alternatives considered

- **Strict Nygard-style ADRs** (sequential numbers only, never edited after
  acceptance). Well known, but file names do not show when a decision was made,
  and every refinement needs a new ADR, scattering one subject across many files.
  The date prefix and editable accepted ADRs avoid both.

## Consequences

- The reasoning behind important choices is preserved and reviewable, including
  the decisions that were later reversed.
- New contributors, reviewers and readers can understand the architecture
  without reading the whole codebase.
- The text of an accepted ADR can change. Git keeps the exact earlier wording,
  and the **History** section explains changes that need it.
