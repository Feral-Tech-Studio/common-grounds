# Common Grounds — domain rule notes

> **Working notes:** they may be outdated or misleading, and only give the
> broader picture. The written ADRs, domain documents, domain rules and their
> examples are what counts.

Notes for each domain rule in [Planned.md](Planned.md), in the same
order: the starting point for the domain documents in this folder. These are
working notes, not a domain document.

### [Bag and per-kg prices, delivery fee](2026-12-23-001-pricing.md) ✅
- Written as [2026-12-23-001-pricing.md](2026-12-23-001-pricing.md); it wins
  if the two differ.
- Pricing rules are a resource in the application, owned by a roaster (like a
  group order). The rule is their structure: bag prices, per-kg tiers, a delivery
  fee. The values below are one roaster's prices, used as samples.
- Under 1 kg, or exactly 1 kg with 250 g bags, priced by bag:
  - 250 g bags:
    - 1 bag: R$ 35.99;
    - 2 bags: R$ 59.89;
    - 3 bags: R$ 85.99;
    - 4 bags: R$ 99.99.
  - A single 500 g bag: R$ 50.99;
  - 500 g + 250 g: the sum of the two bag prices, R$ 86.98;
  - 500 g + 2 × 250 g: R$ 110.88.
- Otherwise, priced by the group's total kg, rounded up to the cent. This
  includes exactly 1 kg without 250 g bags (R$ 95.99):
  - 1 kg: R$ 95.99/kg;
  - 2 kg: R$ 94.50/kg;
  - 5 kg: R$ 92.50/kg.
- Delivery is optional; per city, the roaster sets a fee or in-store pickup.
  Any other city: delivery unavailable. Belo Horizonte: R$ 8.00.

### [Cost-split modes](2026-12-24-002-cost-split.md) ✅
- Written as [2026-12-24-002-cost-split.md](2026-12-24-002-cost-split.md); it
  wins if the two differ.
- No mode to choose: the split follows how the group order is priced.
  - Priced by bag: each person pays for their own bags; the 250 g bags share
    the price for their number of bags.
  - Priced by weight: each person pays in proportion to the weight they ordered.
- Delivery: one fee, divided equally among the people in the group order.

### [Rounding and leftover cents](2026-12-24-002-cost-split.md) ✅
- Written as [2026-12-24-002-cost-split.md](2026-12-24-002-cost-split.md)
  (002-001).
- Each share is rounded down once; the leftover cents go one at a time down a
  list: larger share first, then people outside subgroups, then random.

### What each role can do
- **Owner:** everything, including managing grants.
- **Editor:** edits the resource and all cards.
- **Card holder:** edits only their own card, all its personal orders included;
  adds personal orders for other people and invites members.
- **Member:** edits only their own personal order.
- **Viewer:** read only.

### Subgroups and who pays
- A card has a card holder and optional other people: invited members or
  people added by name only (see [Glossary.md](Glossary.md)).
- Each subgroup member, invited or not, either pays their own bill (own amount
  and paid flag) or is charged to the card holder.
- To the organizer, who pays within a card makes no difference; the split
  still shows each person's amount.

### Group order lifecycle
- Grind per line: whole bean or ground; the same coffee can appear on two lines.
- Group orders are open or closed; closed ones are locked except for paid flags and
  keep the prices they were closed with (snapshot ADR).
- Group orders can be duplicated; the new one keeps the people and their codes.

### Card codes kept across group orders
- A person keeps their card code across group orders. The code format is in the public codes ADR.

### What roasters can see
- Roasters see the consolidated group order (coffees, quantities, grind, delivery)
  but not each person's amounts or payment status.

### Amount charged in each person's Pix code
- Each person's Pix code carries the amount they owe.
