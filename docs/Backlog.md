# Common Grounds — Backlog

> **Working notes:** they may be outdated or misleading, and only give the
> broader picture. The written ADRs, domain documents, domain rules and their
> examples are what counts.

Ideas and tasks worth keeping that are not scheduled yet. `#` is the order in
which to pick them up; renumber when an item is added or removed. When an item
is picked up, move it to [Planned.md](adr/Planned.md) or to the work that
implements it, and remove it from here.

| # | Item | Priority | Milestone | Required ADRs | Origin | Added |
|---|---|---|---|---|---|---|
| 1 | Run gitleaks in CI on every pull request and push to `main`, with the gitleaks CLI installed by mise (the GitHub Action needs a licence key for organization accounts; unverified) | High | M3 | CI/CD | Repo going public | 2026-12-22 |
| 2 | Pre-commit hook that runs gitleaks on staged changes (`gitleaks git --pre-commit --staged`). Decided with the other hooks in the code style and tooling ADR | Medium | M3 | Code style and tooling | Repo going public | 2026-12-22 |
| 3 | Pre-commit hook that runs `domain:check` (or `domain:render`). The decision is recorded in the code style and tooling ADR; built when there is a use for it, if the effort is low. Skippable with `git commit --no-verify` | Low | M3 | ADR-003, code style and tooling | ADR-002 review | 2026-12-21 |
| 4 | Decide whether the observability ADR is too much for the MVP: start with Sentry only and add OpenTelemetry and Grafana Cloud later | Medium | M4 | Observability | ADR-004 review | 2026-12-22 |
| 5 | Automate dependency updates (Renovate or Dependabot); no ADR planned for it yet. Decide with CI | Low | M3 | ADR-004, CI/CD | ADR-004 review | 2026-12-22 |
| 6 | Publish the ADRs as a browsable site on GitHub Pages, for example with Log4brains, from a job that runs after a push to `main` | Low | Not set | ADR-002, CI/CD | ADR-002 review | 2026-12-21 |
