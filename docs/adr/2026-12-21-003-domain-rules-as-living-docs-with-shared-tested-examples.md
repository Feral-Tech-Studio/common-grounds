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

Common Grounds has a fair amount of business logic: per-bag and per-kg pricing,
the delivery fee, how the group price is split between people, subgroups and who
pays for whom, what each role may do. In the prototype, these rules were worked
out in conversation and lived only in code and chat history.

While planning the ADRs, some of these rules were drafted as ADRs (cost-split
modes, subgroups, who may edit which card). That is a poor fit:

- ADRs record **architecture decisions**. Once accepted, they are edited only
  for a good reason, with a **History** entry, or replaced by a new ADR
  ([ADR-001](2026-12-21-001-record-architecture-decisions.md)). Business rules
  change whenever the supplier or the group changes how things work, so every
  price or split change would mean another edit or another ADR.
- The decision history would fill up with business changes that have no
  architectural impact.

At the same time, business rules need to be written down somewhere readable,
including by people who do not read code (the organizer, the supplier). And any
written description of the rules tends to drift from the code over time unless
something checks it.

## Decision

Business rules live in **living domain documents**, separate from ADRs, and the
examples in those documents are the **same data the tests use**.

### Location

```
docs/domain/
  glossary.md            terms: order, card, subgroup, person, payer, supplier…
  pricing.md             per-bag and per-kg rules, delivery fee
  cost-split.md          split modes, who pays what, rounding tie-break
  orders.md              open/closed orders, duplication, grind per line
  permissions.md         what each role can do
  examples/
    pricing.yml          examples for pricing.md
    cost-split.yml       examples for cost-split.md
    permissions.yml      role × action table for permissions.md
```

New documents and example files are added as the domain grows.

### Documents and rule IDs

- Each document states its rules in short prose, one heading per rule.
- Each rule has an ID with a letter for its document and a number (`P1`, `P2`
  for pricing; `S1`, `S2` for cost split, and so on). IDs are **never reused**:
  when a rule is removed, its ID is retired, so older examples, commits and pull
  requests never point to a different rule.
- The rules of a document are listed in its front matter, the way an ADR has an
  `id`. Each listed rule has a heading starting with its ID:

  ```markdown
  ---
  rules:
    - id: P1
      title: Bag prices under 1 kg
    - id: P2
      title: Per-kg prices from 1 kg
  ---
  # Pricing

  ### P1 — Bag prices under 1 kg

  Orders under 1 kg, or of up to 4 bags of 250 g, are priced by bag.
  ```

- Domain documents are edited freely and reviewed in pull requests, like code.
  They are not immutable.
- A domain document may link to an ADR when a rule depends on an architecture
  decision (for example, amounts in integer cents). ADRs never contain business
  rules.

### Examples as the single source

- Concrete examples live in YAML files under `docs/domain/examples/`. Each
  example names the rule it covers. Amounts are integer cents and bag sizes are
  grams, matching how the code represents them:

  ```yaml
  examples:
    - rule: P1
      description: 4 bags of 250 g
      order: [{ grams: 250, bags: 4 }]
      total: 9999
    - rule: P2
      description: exactly 1 kg, but not 4 × 250 g
      order: [{ grams: 500, bags: 2 }]
      total: 9599
  ```

  The input and result fields depend on the document: an order and a total for
  pricing, people and shares for cost split, a role, an action and an outcome
  for permissions.
- **Tests read these files directly.** The pricing engine's tests load every
  pricing and cost-split example and check the result. The permission tests
  load `permissions.yml` as their matrix of roles and actions.
- **Coverage applies to documents with an examples file.** In those, every
  listed rule needs at least one example. Documents without one, such as
  `orders.md`, describe behavior that integration and end-to-end tests check
  instead.
- **The tables in the Markdown are generated** from the YAML files by a script,
  one table per rule, placed under that rule's heading between markers. Each
  rule's table has the columns that fit it:

  ```markdown
  <!-- examples:start pricing.yml rule=P1 — generated, do not edit -->
  | Order | Total |
  |---|---|
  | 4 × 250 g | R$ 99.99 |
  <!-- examples:end -->
  ```

  The tables are never edited by hand.

### Tooling and CI

- `domain:render` regenerates the example tables in every domain document.
- `domain:check` changes nothing and fails if:
  - a document's front matter is missing, is not valid YAML, or lists the same
    rule ID twice;
  - a listed rule has no matching heading, or a rule heading is not listed;
  - an examples file is not valid YAML, or an example names a rule that is not
    listed in its document;
  - in a document with an examples file, a listed rule has no example;
  - a generated table is out of date.
- CI runs `domain:check` and the test suite on every pull request and every push
  to `main`, alongside the ADR checks from
  [ADR-002](2026-12-21-002-check-adrs-in-ci.md). CI never commits.

### When this is built

The scripts are built with the first domain document, so they are tested
against a real document and not only made-up files. They need the package
setup from ADR-004 for the YAML parser, but not CI: until CI exists, they are
run locally.

### Changing a rule

A change to a business rule updates, in the same pull request:

1. the code;
2. the examples file, adding or changing examples for the affected rules;
3. the prose and the `rules` list in the domain document;
4. the regenerated tables (`domain:render`).

## Alternatives considered

- **Business rules inside ADRs.** Keeps everything in one place, but accepted
  ADRs are meant to change rarely, so every rule change would need a History
  entry or a new ADR, and the decision history would be cluttered with
  non-architectural changes.
- **Markdown only.** Easy to write and read, but nothing checks it against the
  code, so it drifts.
- **Markdown plus tests that repeat the same cases.** Better, but the examples
  exist in two places that have to be kept in sync by hand.
- **Rule IDs listed only in the examples files.** Nothing to parse in the
  Markdown, but a rule without an example would then be listed nowhere, so the
  coverage check could not notice it.
- **One table per document.** Simpler to generate, but the examples sit away
  from their rules and every row has to share the same columns.
- **Executable specifications in Gherkin** (`Given / When / Then`, run with
  cucumber-js or playwright-bdd). Very readable and directly executable, but more
  tooling and a verbose format for rules that are mostly tables of numbers, like
  prices and splits. It remains an option for behavior-heavy flows later.
- **Tests only, no domain documents.** No drift at all, but the rules are
  unreadable for non-developers and hard to review as a whole.
- **External wiki or Notion.** Easy to edit, but disconnected from the code,
  not reviewed with changes, and invisible to someone who only sees the
  repository.
- **A pre-commit hook that runs `domain:render`.** Saves a manual step, but
  `domain:check` already catches stale tables. Kept in
  [Backlog.md](../Backlog.md).

## Consequences

- Business rules have one readable home, separate from architecture decisions.
  ADRs stay focused on architecture.
- The examples cannot disagree with the code or with the tables in the
  documents without CI failing: the tests and `domain:check` catch any mismatch.
- Every rule in a document with an examples file has at least one example. The
  check does not judge whether the examples are enough: edge cases such as
  exactly 1 kg, 4 versus 5 bags of 250 g and the 500 g + 250 g mix are expected
  in the pricing and cost-split examples, and review makes sure they are there.
- Rules in documents without an examples file, such as order lifecycle rules,
  are checked only by the tests that cover that behavior.
- The prose itself is still checked only by people. Keeping it short and letting
  the examples carry the detail limits the risk.
- A rule change touches several files in one pull request. That is deliberate:
  it keeps them consistent.
- Two small scripts and a CI step need maintaining.
- Several items planned as ADRs (cost-split modes, subgroups and who pays,
  participants editing only their own card) become domain documents instead.

## History

- 2026-12-22 — The scripts are built right after ADR-004 instead of as soon as
  there is a first rule, because they need a package setup for the YAML parser.
- 2026-12-22 — The scripts are built with the first domain document instead of
  right after ADR-004: before a document exists, they could only be tested
  against made-up files, and its format may still change.
