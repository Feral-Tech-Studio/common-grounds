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

[ADR-001](2026-12-21-001-record-architecture-decisions.md) sets the ADR rules:
file naming, YAML front matter and lifecycle statuses. Unchecked, they erode: an
invalid status, an `id` not matching the file name, a `superseded_by` pointing
nowhere, an old ADR left `accepted` after being replaced.

## Decision

Treat ADRs like code: a script checks them, and CI runs it.

### Which files are ADRs

Files in `docs/adr/` matching the ADR-001 naming pattern. Others, such as
`Template.md` and working notes, are ignored.

### Checks

`adr:check` changes nothing and fails if:

- a Markdown file in `docs/adr/` has an `id` of `ADR-` and three digits, such as
  `ADR-004`, but not an ADR name. The Template's `ADR-NNN` does not match, so it
  is skipped;
- the front matter is missing or not valid YAML;
- a required field is missing (`id`, `title`, `status`, `date`, `supersedes`,
  `superseded_by`, `tags`);
- `status` is not one of the ADR-001 statuses;
- `date` is not a valid `YYYY-MM-DD` date, or differs from the file name;
- `supersedes` or `tags` is not a list, or `superseded_by` is neither an ADR ID
  nor `null`;
- `id` does not match the file number, or two ADRs share a number;
- an ADR lists its own ID in `supersedes` or `superseded_by`;
- an ID in `supersedes` or `superseded_by` does not exist;
- `status` is `superseded` without `superseded_by`, or the reverse;
- `superseded_by` names an ADR that does not list it in `supersedes`, or that is
  `draft`, `proposed` or `rejected`;
- an `accepted` ADR lists in `supersedes` an ADR not marked `superseded` with
  `superseded_by` pointing back.

The last rule applies only once the new ADR is accepted; until then, or if it is
rejected, the ADRs it would replace stay as they are. So the pull request that
accepts an ADR also marks the ones it replaces `superseded`.

### Enforcement in CI

CI runs `adr:check` on every pull request and every push to `main`. CI never
commits; a fix is a normal commit in the pull request.

### When this is built

Right after ADR-004 sets up the package manager. Until the CI pipeline exists
(M3 in `Planned.md`), it runs locally; until the script exists, review checks
the rules.

## Alternatives considered

- **No automated checks.** No tooling, but inconsistencies go unnoticed.
- **A generated ADR index.** A one-page `README.md`, but it needs a second script
  and a check that it is current. GitHub already lists ADRs by date and title,
  and the plan tracks their status.
- **CI fixes problems and commits.** No local step, but CI commits skip review,
  need write permissions and can race with other merges.
- **A JSON Schema checked by an existing validator.** Covers single-field checks
  without our own code, but sees one file at a time: it cannot check that IDs
  exist, numbers are unique or `supersedes` and `superseded_by` agree. The script
  is needed for those anyway, and field checks are a few lines in it.
- **Log4brains only.** A browsable site, but it does not validate project rules
  such as `supersedes` consistency.

## Consequences

- Naming and front matter rules are checked automatically, before review. Body
  sections and editing rules are still checked in review.
- No generated summary: readers browse `docs/adr/` or the plan. One can be added
  later if missed.
- One small script and a CI step to maintain; the script changes with the front
  matter format.
- Documentation follows the same quality process as code, part of the project's
  purpose as a portfolio.

## History

- 2026-12-22 — The script is built right after ADR-004 instead of with CI in
  M3, because it does not need CI to run.
