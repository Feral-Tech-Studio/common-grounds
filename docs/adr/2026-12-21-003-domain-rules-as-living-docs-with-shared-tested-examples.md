---
id: ADR-003
title: Domain rules as living docs with shared, tested examples
status: accepted
date: 2026-12-21
supersedes: []
superseded_by: null
tags: [process, quality, domain]
---

# ADR-003 — Domain rules as living docs with shared, tested examples

## Context

Domain rules (pricing, cost split, permissions) need a home readable by
non-developers that does not drift from the code. ADRs are a poor fit: they
record architecture, and domain rules change often.

## Decision

Domain rules live in **domain documents** in `docs/domain/`, separate from ADRs.
Their examples are the **same data the tests use**.

### Files

- Documents are named like ADRs: `YYYY-MM-DD-NNN-short-title.md`, numbers never
  reused.
- Examples, if any: `docs/domain/examples/NNN-short-title.yml`, one or more
  per document; split a file when it grows.
- Capitalized files (`Glossary.md`, `Planned.md`, `Notes.md`) are working notes;
  the scripts ignore them.

### Rules

- One `###` heading per rule, `NNN-RRR — Title`, with short prose. Other
  sections use `##`.
- Rule ID `NNN-RRR`: the document number and a rule number, **never reused**.
- Edited freely, reviewed in pull requests. May link to ADRs; ADRs never hold
  domain rules.

### Examples

- Grouped by rule ID; each rule has its examples and, optionally, its `columns`.
  Amounts in integer cents, weights in grams.
- **Tests read these files directly.** A result matches when every field the
  example lists matches; unlisted fields are ignored.
- Rules without examples are covered by integration and end-to-end tests.
- `domain:render` generates one table per rule, under its heading, between
  markers, with the rule's `columns`; without them, input and result are shown
  as YAML. Never edited by hand.
- A column may name a `format` for its values, such as `cents` (`R$ 99.99`),
  `kg` (`1.5 kg`) or `lines` (`1 × 500 g + 2 × 250 g`).

### Workflow in practice

The first domain document,
[2026-12-23-001-pricing.md](../domain/2026-12-23-001-pricing.md), and its
examples, [001-pricing.yml](../domain/examples/001-pricing.yml); the input holds
the roaster's pricing rules and the group order.

### Checks

`domain:check` changes nothing and fails on:

- a non-capitalized Markdown file not named like a domain document, or a
  duplicate document number;
- a `###` heading not in the form `NNN-RRR — Title`;
- a rule ID whose `NNN` is not its document's number, or used twice;
- an examples file without document, invalid, or naming an unknown rule or
  one from another document;
- a rule with examples in two files;
- a `columns` path matching no field in the rule's examples;
- a rule without examples, in a document with examples;
- a stale table.

CI runs it and the tests on every pull request and push to `main`, with
`adr:check` ([ADR-002](2026-12-21-002-check-adrs-in-ci.md)). CI never commits.

### Rollout

Built with the first domain document, to test against a real one. Needs the
ADR-004 package setup; until CI exists, runs locally.

A rule change updates code, examples, prose and tables in one pull request.

## Alternatives considered

- **Domain rules in ADRs.** Clutters the decision history.
- **Markdown only.** Drifts from the code.
- **Tests only.** Unreadable for non-developers.
- **Gherkin.** More tooling, verbose for tables of numbers.
- **Wiki or Notion.** Outside the repository and review.

## Consequences

- Domain rules and architecture decisions are recorded separately.
- Examples cannot disagree with code or tables without CI failing.
- Prose checked only in review.
- Two scripts and a CI step to maintain.
