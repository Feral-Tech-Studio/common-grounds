# Common Grounds — domain rule plan

> **Working notes:** they may be outdated or misleading, and only give the
> broader picture. The written ADRs, domain documents, domain rules and their
> examples are what counts.

Domain rules planned for the living documents in this folder, as decided
in
[ADR-003](../adr/2026-12-21-003-domain-rules-as-living-docs-with-shared-tested-examples.md).
Milestones, open questions and the ADRs are in
[docs/adr/Planned.md](../adr/Planned.md); notes for each rule in
[Notes.md](Notes.md), in the same order. Last updated: 2026-12-26.

- Planned rules have no ID; in the domain documents, rules get their own IDs
  (`NNN-RRR`, such as `001-001`).
- **PDD:** a planned domain document, not written yet. `PDD-NNN` becomes
  document `NNN` when written; its number may change until then.
- Domain rules get no ADR (ADR-001).
- Documents are named `YYYY-MM-DD-NNN-short-title.md` when written (ADR-003);
  the table below uses short names until then.
- Pricing rules and menus are resources in the application, owned by a roaster,
  like group orders. Domain rules describe how they work; the prices in the notes
  and examples are sample values, not the app's data.

## Full list

Sorted by milestone, then in the order to write them.

| Nº | Title | Document | Phase | Milestone | State |
|---|---|---|---|---|---|
| 001 | Bag and per-kg prices, delivery fee | [2026-12-23-001-pricing.md](2026-12-23-001-pricing.md) | MVP | M2 | ✅ Written |
| 002 | Cost-split modes | [2026-12-24-002-cost-split.md](2026-12-24-002-cost-split.md) | MVP | M2 | ✅ Written |
| 002 | Rounding and leftover cents | [2026-12-24-002-cost-split.md](2026-12-24-002-cost-split.md) | MVP | M2 | ✅ Written |
| 003 | What each role can do; card holders edit only their own card, members only their own personal order | [2026-12-24-003-permissions.md](2026-12-24-003-permissions.md) | MVP | M2 | ✅ Written |
| 003 | What roasters can see | [2026-12-24-003-permissions.md](2026-12-24-003-permissions.md) | MVP | M2 | ✅ Written |
| 002 | Subgroups and who pays | [2026-12-24-002-cost-split.md](2026-12-24-002-cost-split.md) | MVP | M4 | |
| PDD-004 | Group order lifecycle: open, issued, received, closed, cancelled; duplicated; grind per line | `orders.md` | MVP | M4 | |
| PDD-005 | Amount charged in each person's Pix code | `payments.md` (new) | v2 | M5 | |
