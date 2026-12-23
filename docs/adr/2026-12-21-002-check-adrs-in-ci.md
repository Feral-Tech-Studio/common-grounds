---
id: ADR-002
title: Check ADRs in CI
status: accepted
date: 2026-12-21
supersedes: []
superseded_by: null
tags: [process, quality]
---

# ADR-002 — Check ADRs in CI

## Context

[ADR-001](2026-12-21-001-record-architecture-decisions.md) defines how decisions
are recorded: short Markdown files in `docs/adr/`, a naming convention, YAML
front matter and lifecycle rules (`draft`, `proposed`, `accepted`, `rejected`,
`deprecated`, `superseded`).

Those rules only help if they are followed. Without checks, mistakes creep in:
a status outside the allowed list, an `id` that does not match the file name,
a `superseded_by` pointing to an ADR that does not exist, or an old ADR left
`accepted` after a newer one replaced it.

## Decision

We will treat ADRs like code: a script checks them, and CI runs it.

### Which files are ADRs

Every file in `docs/adr/` whose name matches `YYYY-MM-DD-NNN-short-title.md` is
an ADR, where `short-title` is lowercase words separated by hyphens. Other files,
such as `Template.md` and working notes, are ignored.

### Checks

`adr:check` changes nothing and fails if:

- a Markdown file in `docs/adr/` has an `id` made of `ADR-` and three digits,
  such as `ADR-004`, but its name does not match the ADR pattern. The
  Template's placeholder `ADR-NNN` does not match, so the Template is skipped;
- the front matter is missing or is not valid YAML;
- a required field is missing (`id`, `title`, `status`, `date`, `supersedes`,
  `superseded_by`, `tags`);
- `status` is not one of `draft`, `proposed`, `accepted`, `rejected`,
  `deprecated`, `superseded`;
- `date` is not a valid `YYYY-MM-DD` date, or differs from the date in the file
  name;
- `supersedes` or `tags` is not a list, or `superseded_by` is neither an ADR
  ID nor `null`;
- `id` does not match the number in the file name, or two ADRs share a number;
- an ADR lists its own ID in `supersedes` or `superseded_by`;
- an ID in `supersedes` or `superseded_by` does not exist;
- `status` is `superseded` but `superseded_by` is empty, or `superseded_by` is
  set but `status` is not `superseded`;
- an ADR's `superseded_by` names an ADR that does not list it in `supersedes`;
- an ADR's `superseded_by` names an ADR that is `draft`, `proposed` or
  `rejected`;
- an `accepted` ADR lists an ADR in `supersedes` that is not marked `superseded`
  with `superseded_by` pointing back.

The supersedes rule applies only once the new ADR is accepted. While it is
`draft` or `proposed`, or if it is `rejected`, the ADRs it would replace stay as
they are. Because the check runs on every pull request, the pull request that
accepts the new ADR must also mark the ADRs it replaces as `superseded`.

### Enforcement in CI

On every pull request and every push to `main`, CI runs `adr:check`.

CI never commits to the repository. Fixing a failure is always a normal commit
in the pull request.

### When this is built

The script is built right after ADR-004 sets up the package manager. It does
not need CI: until the CI pipeline exists (M3 in `Planned.md`), it is run
locally, and the CI step is added with the pipeline. Until the script exists,
the rules are checked in review.

## Alternatives considered

- **No automated checks.** No tooling to build, but inconsistencies go unnoticed
  until someone reads the files carefully.
- **Also generate an index of the ADRs.** A `README.md` listing current
  decisions and their history would give a one-page view, but it needs a second
  script and a CI check that it is up to date. GitHub already lists the ADRs in
  date order with their titles in the file names, the plan tracks their status,
  and questions such as "what is in effect today?" can be answered by reading the
  ADRs directly or asking an AI assistant.
- **CI fixes problems and commits the result.** No local step, but commits made
  by CI skip review, need write permissions and can race with other merges.
- **A JSON Schema for the front matter, checked by an existing validator.** It
  covers the checks on single fields (required fields, allowed statuses, date
  format) without code of our own, but it sees one file at a time: it cannot
  check that referenced IDs exist, that numbers are unique or that
  `supersedes` and `superseded_by` agree. The script is needed for those anyway,
  and the field checks are only a few lines in it.
- **Rely only on Log4brains.** It produces a browsable site, but it does not
  validate the project's own rules, such as the consistency of `supersedes` and
  `superseded_by`.

## Consequences

- The naming and front matter rules from ADR-001 are checked automatically, so
  mistakes are caught by CI before review instead of discovered later. The body
  sections and the editing rules are still checked in review.
- There is no generated summary of the decisions. Readers browse `docs/adr/` or
  the plan, and a summary can be added later if it is missed.
- One small script and a CI step need to be maintained. If the front matter
  format changes, the script changes with it.
- The setup shows that documentation follows the same quality process as the
  code, which is part of the project's purpose as a portfolio.

## History

- 2026-12-22 — The script is built right after ADR-004 instead of with CI in
  M3, because it does not need CI to run.
