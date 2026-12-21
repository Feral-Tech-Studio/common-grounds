---
id: ADR-002
title: Validate and compile ADRs in CI
status: draft
date: 2026-12-21
supersedes: []
superseded_by: null
tags: [process, quality]
---
 
# ADR-002 — Validate and compile ADRs in CI
 
## Context
 
[ADR-001](2026-12-21-001-record-architecture-decisions.md) defines how decisions
are recorded: one Markdown file per decision in `docs/adr/`, a naming
convention, YAML front matter and lifecycle rules (`draft`, `proposed`,
`accepted`, `rejected`, `deprecated`, `superseded`).
 
Those rules only help if they are followed. Without checks, mistakes creep in:
a status outside the allowed list, an `id` that does not match the file name,
a `superseded_by` pointing to an ADR that does not exist, or an old ADR left
`accepted` after a newer one replaced it.
 
Readers also need a quick way to see which decisions are in effect today.
Reading every ADR in order to find out is slow, and a hand-maintained index
drifts out of date.
 
## Decision
 
We will treat ADRs like code: a script checks them and generates their index,
and CI enforces both.
 
### Validation
 
A script (`pnpm adr:check`) reads the front matter of every file in
`docs/adr/` (except `README.md`, `Template.md` and `Planned.md`)
and fails if:
 
- a required field is missing (`id`, `title`, `status`, `date`, `supersedes`,
  `superseded_by`, `tags`);
- `status` is not one of `draft`, `proposed`, `accepted`, `rejected`,
  `deprecated`, `superseded`;
- `date` is not a valid `YYYY-MM-DD` date;
- `id` does not match the number in the file name, or two ADRs share a number;
- an ID in `supersedes` or `superseded_by` does not exist;
- the links are inconsistent: an ADR marked `superseded` has no
  `superseded_by`, or an ADR listed in another one's `supersedes` is not marked
  `superseded` and pointing back.
 
### Compiled index
 
A script (`pnpm adr:index`) generates `docs/adr/README.md` with two tables:
 
- **Current decisions:** accepted ADRs that have not been superseded, with
  their latest **Updates** entry, if any;
- **History:** every ADR in order, with its date and status, and links between
  superseded ADRs and their replacements.
 
The generated file is committed. The script is run locally (or by a pre-commit
hook) whenever an ADR changes.
 
### Enforcement in CI
 
On every pull request and every push to `main`, a GitHub Actions job:
 
1. runs `pnpm adr:check`;
2. runs `pnpm adr:index` and fails if `docs/adr/README.md` changed, which means
   the committed index is out of date.
 
CI never commits to the repository. Fixing a failure is always a normal commit
in the pull request.
 
### Publishing (optional)
 
The ADRs may later be published as a browsable site on GitHub Pages, for
example with Log4brains, from a job that runs after a successful push to
`main`. That is not required for this decision to be in effect.
 
## Alternatives considered
 
- **No automated checks.** No tooling to build, but inconsistencies go unnoticed
  until someone reads the files carefully, and the index has to be maintained
  by hand.
- **CI regenerates the index and commits it to `main`.** Keeps the index always
  current with no local step, but bot commits on `main` clutter the history,
  need write permissions in CI and can race with other merges. Checking that
  the committed index is current gives the same guarantee without those costs.
- **Generate the index only when publishing the site.** The repository itself
  would have no up-to-date summary, and readers browsing GitHub would miss it.
- **Rely only on Log4brains.** It produces a good site, but it does not validate
  the project's own rules, such as the consistency of `supersedes` and
  `superseded_by`.
 
## Consequences
 
- The ADR rules from ADR-001 are checked automatically, so mistakes are caught
  in review instead of discovered later.
- `docs/adr/README.md` is always in sync with the ADRs and gives a one-page
  view of the architecture as it stands today.
- Changing an ADR needs one extra local step (`pnpm adr:index`). A pre-commit
  hook can make it automatic.
- Two small scripts and a CI job need to be maintained. If the front matter
  format changes, the scripts change with it.
- The setup shows that documentation follows the same quality process as the
  code, which is part of the project's purpose as a portfolio.
 