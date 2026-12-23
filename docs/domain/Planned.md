# Common Grounds — domain rule plan

Domain rules (DR) planned for the living documents in this folder, as decided
in
[ADR-003](../adr/2026-12-21-003-domain-rules-as-living-docs-with-shared-tested-examples.md).
Milestones, open questions and the ADRs are in
[docs/adr/Planned.md](../adr/Planned.md); notes for each rule in
[Notes.md](Notes.md), in the same order. Last updated: 2026-12-23.

- `DR-NN` is only an ID for this plan. In the domain documents, rules use their
  own IDs (`NNN-RRR`, such as `001-001`).
- Domain rules get no ADR (ADR-001).
- Documents are named `YYYY-MM-DD-NNN-short-title.md` when written (ADR-003);
  the table below uses short names until then.
- Pricing rules and menus are resources in the application, owned by a roaster,
  like orders. Domain rules describe how they work; the prices in the notes
  and examples are sample values, not the app's data.

## Full list

Sorted by milestone, then by number.

| Nº | Type | Title | Document | Phase | Milestone | State |
|---|---|---|---|---|---|---|
| DR-01 | DR | Bag and per-kg prices, delivery fee | [2026-12-23-001-pricing.md](2026-12-23-001-pricing.md) | MVP | M2 | ✅ Written |
| DR-02 | DR | Cost-split modes | `cost-split.md` | MVP | M2 | |
| DR-03 | DR | Rounding and leftover cents | `cost-split.md` | MVP | M2 | |
| DR-07 | DR | What each role can do; participants edit only their own card and subgroup | `permissions.md` | MVP | M2 | |
| DR-04 | DR | Subgroups and who pays | `cost-split.md` | MVP | M4 | |
| DR-05 | DR | Order lifecycle: open, closed, duplicated; grind per line | `orders.md` | MVP | M4 | |
| DR-06 | DR | Card codes kept across orders | `orders.md` | MVP | M4 | |
| DR-08 | DR | What roasters can see | `permissions.md` | v2 | M5 | |
| DR-09 | DR | Amount charged in each person's Pix code | `payments.md` (new) | v2 | M5 | |
