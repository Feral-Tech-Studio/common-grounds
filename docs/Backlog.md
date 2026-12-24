# Common Grounds — Backlog

Ideas and tasks worth keeping that are not scheduled yet. `#` is the order in
which to pick them up; renumber when an item is added or removed. When an item
is picked up, move it to [Planned.md](adr/Planned.md) or to the work that
implements it, and remove it from here.

| # | Item | Priority | Milestone | Required ADRs | Origin | Added |
|---|---|---|---|---|---|---|
| 1 | Run gitleaks in CI on every pull request and push to `main`, with the gitleaks CLI installed by mise (the GitHub Action needs a licence key for organization accounts; unverified) | High | M3 | ADR-017 | Repo going public | 2026-12-22 |
| 2 | Pre-commit hook that runs gitleaks on staged changes (`gitleaks git --pre-commit --staged`). Decided with the other hooks in ADR-015 | Medium | M3 | ADR-015 | Repo going public | 2026-12-22 |
| 3 | Pre-commit hook that runs `domain:check` (or `domain:render`). The decision is recorded in ADR-015; built when there is a use for it, if the effort is low. Skippable with `git commit --no-verify` | Low | M3 | ADR-003, ADR-015 | ADR-002 review | 2026-12-21 |
| 4 | Decide whether ADR-020 (observability) is too much for the MVP: start with Sentry only and add OpenTelemetry and Grafana Cloud later | Medium | M4 | ADR-020 | ADR-004 review | 2026-12-22 |
| 5 | Automate dependency updates (Renovate or Dependabot); no ADR planned for it yet. Decide with CI | Low | M3 | ADR-004, ADR-017 | ADR-004 review | 2026-12-22 |
| 6 | Publish the ADRs as a browsable site on GitHub Pages, for example with Log4brains, from a job that runs after a push to `main` | Low | Not set | ADR-002, ADR-017 | ADR-002 review | 2026-12-21 |
