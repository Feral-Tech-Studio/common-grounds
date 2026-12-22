# Common Grounds — Backlog

Ideas and tasks worth keeping that are not scheduled yet. `#` is the order in
which to pick them up; renumber when an item is added or removed. When an item
is picked up, move it to [Planned.md](adr/Planned.md) or to the work that
implements it, and remove it from here.

| # | Item | Priority | Milestone | Required ADRs | Origin | Added |
|---|---|---|---|---|---|---|
| 1 | Build `adr:check` (ADR-002) and `domain:check` and `domain:render` (ADR-003), run locally until CI exists | High | M1, right after ADR-004 | ADR-002, ADR-003, ADR-004 | ADR-002 and ADR-003 timing | 2026-12-22 |
| 2 | Pre-commit hook that runs `domain:check` (or `domain:render`). The decision is recorded in ADR-015; built when there is a use for it, if the effort is low. Skippable with `git commit --no-verify` | Low | M3 | ADR-003, ADR-015 | ADR-002 review | 2026-12-21 |
| 3 | Publish the ADRs as a browsable site on GitHub Pages, for example with Log4brains, from a job that runs after a push to `main` | Low | Not set | ADR-002, ADR-017 | ADR-002 review | 2026-12-21 |
