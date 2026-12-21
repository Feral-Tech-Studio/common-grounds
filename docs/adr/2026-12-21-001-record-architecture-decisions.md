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
 
We will record significant decisions as **Architecture Decision Records (ADRs)**:
short Markdown files kept in the repository and versioned with the code.
 
### What counts as significant
 
An architecture decision gets an ADR when it is hard or costly to reverse, when
it affects the data model, security or public interfaces, or when a reasonable
person could have chosen differently. Routine implementation choices do not need
one.
 
Business rules, such as prices and how costs are split, do not get an ADR: they
change with the business, not with the architecture. How the system supports
them can still be an architecture decision, such as storing amounts in integer
cents.
 
### Location and naming
 
- ADRs live in `docs/adr/`.
- File name: `YYYY-MM-DD-NNN-short-title.md`, for example
  `2026-12-20-004-permission-model.md`.
  - The **date** (the day the ADR was created) keeps files in chronological
    order.
  - The **number** (`NNN`) is a short, stable ID for references
    ("see ADR-004") in commits, pull requests, code comments and other ADRs.
- Numbers are assigned in the order ADRs are created and are **never reused**,
  even if an ADR is rejected or deprecated. If two branches take the same number,
  the one merged later is renumbered before merging.
 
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
3. **Alternatives considered** — the main options rejected, and why.
4. **Consequences** — what becomes easier, what becomes harder, and the risks.
5. **Updates** (optional) — dated notes appended after acceptance.
 
A template is kept at `docs/adr/Template.md`.
 
### Lifecycle and editing rules
 
- **Draft:** the ADR is still being written and may have open questions. It is not
  ready for a decision and may be edited freely.
- **Proposed:** the ADR is ready for a decision and may be edited freely. It is
  reviewed in the same pull request that implements the decision, when there is
  one.
- **Accepted:** the original text is kept as written. Allowed changes are:
  - fixing typos, formatting and broken links;
  - changing the status and filling `superseded_by`;
  - appending dated entries to the **Updates** section, to add context or
    lessons learned without rewriting the original reasoning.
- **Rejected:** the ADR was proposed but not adopted. It is kept for its reasoning.
- **Changing the decision itself** requires a **new ADR** that lists the old one
  in `supersedes`. The old ADR is marked `superseded` and points to the new one.
- **Deprecated** is used when a decision no longer applies and nothing replaces
  it.
 
### Validation and compiled view
 
Checking ADRs for consistency and generating a compiled index are a separate
concern, proposed in [ADR-002](2026-12-21-002-validate-and-compile-adrs-in-ci.md).
 
## Alternatives considered
 
- **No written records.** Zero overhead, but the reasoning lives only in
  memory and chat history, which is exactly the problem this ADR addresses.
- **External wiki or Notion page.** Easy to edit, but it drifts away from the
  code, is not reviewed alongside changes, and is not visible to someone who
  only sees the repository.
- **Strict Nygard-style ADRs** (sequential numbers only, never edited after
  acceptance). Well known, but file names do not show when a decision was made,
  and a total ban on edits discourages adding useful context later. The date
  prefix and the append-only **Updates** section keep the benefits with less
  friction.
- **MADR template only.** More structured (decision drivers, pros and cons per
  option), but heavier than needed for most decisions here. It remains an
  option for decisions with many competing alternatives.
 
## Consequences
 
- The reasoning behind important choices is preserved and reviewable, including
  the decisions that were later reversed.
- New contributors, reviewers and readers can understand the architecture
  without reading the whole codebase.
- If ADR-002 is accepted, a compiled **Current decisions** view will give a
  one-page summary of the architecture as it stands today.
- Writing an ADR adds some effort to significant changes. The template and the
  "significant decision" criteria keep that effort small.
- Keeping ADRs consistent relies on review and, if ADR-002 is accepted, on the
  checks it describes.
 