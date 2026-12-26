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
- Under 1 kg, or exactly 1 kg with at least one 250 g bag, priced by bag:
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
- Each roaster sets their own conditions. Another roaster may price by bag up to
  2 kg: past the end of the bag price list, the list repeats (6 × 250 g = the
  4-bag price + the 2-bag price; 2 × 500 g = twice the 1-bag price).
- Delivery is optional; per city, the roaster sets a fee or in-store pickup.
  Any other city: delivery unavailable. Belo Horizonte: R$ 8.00.

### [Cost-split modes](2026-12-24-002-cost-split.md) ✅
- Written as [2026-12-24-002-cost-split.md](2026-12-24-002-cost-split.md); it
  wins if the two differ.
- No mode to choose: the split follows how the group order is priced.
  - Priced by bag: each person pays for their own bags; the 250 g bags share
    the price for their number of bags.
  - Priced by weight: each person pays in proportion to the weight they ordered.
- Delivery: one fee, split as the group chooses: equally (default),
  proportionally, or by a list of people and amounts.

### [Rounding and leftover cents](2026-12-24-002-cost-split.md) ✅
- Written as [2026-12-24-002-cost-split.md](2026-12-24-002-cost-split.md)
  (002-001).
- Each share is rounded down once; the leftover cents go one at a time down a
  list: larger share first, then people outside subgroups, then earliest
  join; at most one cent per person.

### [What each role can do](2026-12-24-003-permissions.md) ✅
- Written as [2026-12-24-003-permissions.md](2026-12-24-003-permissions.md); it
  wins if the two differ.
- **Owner:** everything, including managing grants.
- **Editor:** edits the resource; in a group order, a co-organizer: everything
  the owner does except managing the owner's and editors' grants, downgrading
  people and deleting the group order.
- **Card holder:** edits only their own card, all its personal orders included;
  adds personal orders for other people and invites members.
- **Member:** edits only their own personal order.
- **Viewer:** read only.
- Removing people: the owner and editors may remove card holders from the
  group order; a card holder may remove their card's members. The owner may
  downgrade an editor to card holder or viewer, or remove them.
- Card holders can be removed only while the group order is open; removing
  one removes them and their card's people from the group order, deleting
  the card, its personal orders and its grants. From issued on, card holders
  cannot be removed, so they can always see what they ordered.
- Group orders are never public; only menus and pricing rules can be.
- One owner per resource. The owner may transfer ownership to an editor or,
  in a group order, a card holder. The former owner becomes an editor and
  keeps their card; the transfer may instead remove them and their card, while
  the group order is open.
- People in a group order see the menu and pricing rules it uses, as of its
  snapshot, without a grant on them.
- Examples: a permission matrix, every role × every action → allowed or
  denied, also read by the integration tests.

### [What roasters can see](2026-12-24-003-permissions.md) ✅
- Written as rule 003-009; it wins if the two differ.
- The owner and editors of a menu and pricing rules see the consolidated group
  order (coffees, quantities, grind, delivery) of every group order that uses
  them, from issued onward, but not each person's amounts or payment status.
- The same whether they are the real roaster or an organizer managing them for
  an external roaster; no separate term.
- Roaster label per personal order: custom if set, else anonymous (A, A-2);
  names only by choice; locked at issued like the rest of the card.

### Subgroups and who pays
- A card has a card holder and optional other people: invited members or
  people added by name only (see [Glossary.md](Glossary.md)).
- Each subgroup member, invited or not, either pays their own bill (own amount
  and paid flag) or is charged to the card holder.
- To the organizer, who pays within a card makes no difference; the split
  still shows each person's amount.
- A **bill** per payer: the card holder's covers the personal orders charged
  to them; a member paying their own has their own. Paid flag per bill,
  delivered flag per personal order. Bill status: **unpaid** → **sent** (the
  payer reports it) → **received** (the owner or an editor confirms, at any
  time). No payment processing: the statuses are just records.
- Payment status is visible only to the owner, editors, the card holder (whole
  card) and each person (their own). Amounts are visible to everyone.

### Group order lifecycle
- Grind per line: whole bean or ground; the same coffee can appear on two lines.
- States: **open** → **issued** (sent to the roaster; cards locked; prices
  come from the snapshot taken when the group order was tied to the menu and
  pricing rules) → **received** (the
  roaster delivers everything to one address) → **closed** (manual action,
  suggested once received and every card is paid; allowed with unpaid cards).
  **Cancelled** from open, issued or received.
- A group order the price engine rejects is not cancelled: it stays open, shows
  the reason and cannot be issued until fixed.
- Paid flags stay editable after closing.
- Group orders can be duplicated; the new one keeps the people.

### Amount charged in each person's Pix code
- Each person's Pix code carries the amount they owe.
