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

Common Grounds, a group coffee ordering tool, will involve many decisions, some
long-lasting. We need a lightweight, durable record of them next to the code,
readable by anyone browsing the repository.

## Decision

Record significant architecture decisions as **Architecture Decision Records**
(ADRs): short Markdown files.

### Location and naming

ADRs live in `docs/adr/`, named `YYYY-MM-DD-NNN-short-title.md`:

- **date**: chronological order;
- **number**: unique ID for references;
- **short title**: lowercase words joined by hyphens.

### Front matter

YAML front matter, readable by tooling:

| Field | Meaning |
|---|---|
| `id` | `ADR-NNN`, matching the file name |
| `title` | Short, imperative or descriptive title |
| `status` | `draft`, `proposed`, `accepted`, `rejected`, `deprecated` or `superseded` |
| `date` | Creation date (`YYYY-MM-DD`) |
| `supersedes` | IDs of ADRs this one replaces |
| `superseded_by` | ID of the replacing ADR, or `null` |
| `tags` | Free-form labels, primary first |

Suggested tags: `process`, `documentation`, `domain`, `access`, `platform`,
`quality`, `privacy`, `security`, `cost`, `ux`.

### Body

1. **Context** — problem, constraints and forces at the time.
2. **Decision** — what we decided.
3. **Alternatives considered** (optional) — main rejected options and why.
4. **Consequences** — what gets easier, what gets harder, the risks.
5. **History** (optional) — a dated entry for a change after acceptance that
   needs explaining.

Template: `docs/adr/Template.md`.

### Lifecycle and editing rules

- **Draft:** being written.
- **Proposed:** ready for review.
- **Accepted:** edited only to correct, clarify or refine the same decision; a
  different decision needs a new ADR.
- **Rejected:** not adopted; kept for its reasoning.
- **Superseded:** replaced by a newer ADR, which lists it in `supersedes`; it
  points back in `superseded_by`.
- **Deprecated:** no longer applies, and nothing replaces it.

Rejecting or deprecating needs a justification in that ADR; a superseding ADR
gives it in its own Context.

## Alternatives considered

- **Strict Nygard-style ADRs** (sequential numbers, never edited after
  acceptance). Well known, but names hide when a decision was made, and every
  refinement needs a new ADR, scattering one subject across many files.

## Consequences

- The reasoning behind important choices stays reviewable, including reversed
  decisions.
- Newcomers understand the architecture without reading the whole codebase.
- Accepted ADRs can change. Git keeps the earlier wording; **History** explains
  changes that need it.
