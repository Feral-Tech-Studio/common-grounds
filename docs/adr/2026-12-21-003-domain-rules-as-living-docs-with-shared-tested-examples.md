---
id: ADR-003
title: Domain rules as living docs with shared, tested examples
status: draft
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
 
- ADRs record **architecture decisions** and are not edited once accepted
  ([ADR-001](2026-12-21-001-record-architecture-decisions.md)).
  Business rules change whenever the supplier or the group changes how things
  work, so every price or split change would need a new superseding ADR.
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
    pricing.yml          single source of examples for pricing.md
    cost-split.yml       single source of examples for cost-split.md
```
 
New documents and example files are added as the domain grows.
 
### Documents
 
- Each document states its rules in short prose. Each rule has an ID
  (`P1`, `P2` for pricing; `S1`, `S2` for cost split, and so on).
- Domain documents are edited freely and reviewed in pull requests, like code.
  They are not immutable.
- A domain document may link to an ADR when a rule depends on an architecture
  decision (for example, amounts in integer cents). ADRs never contain business
  rules.
 
### Examples as the single source
 
- Concrete examples live in YAML files under `docs/domain/examples/`. Each
  example names the rule it covers. Amounts are integer cents and bag sizes are
  grams, matching how the code represents them.
- **Tests read these files directly.** The pricing engine's test suite loads
  every example and checks the result. A separate test fails if a rule ID has no
  example covering it.
- **The tables in the Markdown are generated** from the YAML files by a script
  and placed between markers:
 
  ```markdown
  <!-- examples:start pricing.yml — generated, do not edit -->
  | Rule | Order | Total |
  |---|---|---|
  | P1 | 4 × 250 g | R$ 99.99 |
  <!-- examples:end -->
  ```
 
  The tables are never edited by hand.
 
### Tooling and CI
 
- `domain:render` regenerates the example tables in every domain document.
- `domain:check` changes nothing and fails if any table is out of date.
- CI runs `domain:check` and the test suite on every pull request and every push
  to `main`, alongside the ADR checks from
  [ADR-002](2026-12-21-002-validate-and-compile-adrs-in-ci.md). CI never
  commits.
 
### Changing a rule
 
A change to a business rule updates, in the same pull request:
 
1. the code;
2. the examples file, adding or changing examples for the affected rules;
3. the prose in the domain document;
4. the regenerated tables (`domain:render`).
 
## Alternatives considered
 
- **Business rules inside ADRs.** Keeps everything in one place, but ADRs are
  immutable once accepted, so every rule change would need a superseding ADR, and
  the decision history would be cluttered with non-architectural changes.
- **Markdown only.** Easy to write and read, but nothing checks it against the
  code, so it drifts.
- **Markdown plus tests that repeat the same cases.** Better, but the examples
  exist in two places that have to be kept in sync by hand.
- **Executable specifications in Gherkin** (`Given / When / Then`, run with
  cucumber-js or playwright-bdd). Very readable and directly executable, but more
  tooling and a verbose format for rules that are mostly tables of numbers, like
  prices and splits. It remains an option for behavior-heavy flows later.
- **Tests only, no domain documents.** No drift at all, but the rules are
  unreadable for non-developers and hard to review as a whole.
- **External wiki or Notion.** Easy to edit, but disconnected from the code,
  not reviewed with changes, and invisible to someone who only sees the
  repository.
 
## Consequences
 
- Business rules have one readable home, separate from architecture decisions.
  ADRs stay focused on architecture.
- The examples cannot disagree with the code or with the tables in the
  documents: the tests and `domain:check` catch any mismatch.
- Every rule is covered by at least one example, including the edge cases
  (exactly 1 kg, 4 versus 5 bags of 250 g, the 500 g + 250 g mix).
- The prose itself is still checked only by people. Keeping it short and letting
  the examples carry the detail limits the risk.
- A rule change touches several files in one pull request. That is deliberate:
  it keeps them consistent.
- Two small scripts and a CI step need maintaining. They follow the same pattern
  as the ADR index in ADR-002, so they can share code.
- Several items planned as ADRs (cost-split modes, subgroups and who pays,
  participants editing only their own card) become domain documents instead.
 