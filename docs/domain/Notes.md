# Common Grounds — domain rule notes

Notes for each domain rule (DR) in [Planned.md](Planned.md), in the same
order: the starting point for the domain documents in this folder. These are
working notes, not a domain document.

### DR-01 — Bag and per-kg prices, delivery fee
- Written as [2026-12-23-001-pricing.md](2026-12-23-001-pricing.md); it wins
  if the two differ.
- Pricing rules are a resource in the application, owned by a roaster (like an
  order). The rule is their structure: bag prices, per-kg tiers, a delivery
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

### DR-02 — Cost-split modes
- Two modes, chosen per order:
  - **Proportional (default):** one price per kg applies to everyone, so each person
    pays in proportion to the weight they ordered:
    - 1 to 4 bags of 250 g: the listed price for that number of bags, divided by
      the total weight;
    - 500 g + 250 g: the total price divided by the total weight
      (R$ 86.98 ÷ 0.75 kg, so R$ 57.99 for the 500 g and R$ 28.99 for the 250 g);
    - any other order of 1 kg or more: always the per-kg price of the order.
  - **Separate:** each person pays the per-bag price of their own bags. Only
    available when the order is 1 × 500 g + 1 × 250 g with two payers
    (R$ 50.99 and R$ 35.99).
- Delivery: one fee, divided equally among the people who ordered, in both modes.
- Example, 500 g + 250 g with two payers and delivery (R$ 86.98 + R$ 8.00 =
  R$ 94.98):
  - proportional: R$ 61.99 and R$ 32.99;
  - separate: R$ 54.99 and R$ 39.99.

### DR-03 — Rounding and leftover cents
- The sum of the shares always equals the total.
- For each person, add their share of the items and their share of the delivery
  fee, then round the sum down to the cent. Rounding happens only once.
- The leftover cents are then added back:
  - if one share is the largest, it takes them;
  - if shares are equal, some people pay one cent less than the others. These
    cheaper shares are given out in this order:
    1. subgroup members: the last member of each subgroup, then the second to
       last of each, and so on, starting from the last subgroup listed;
    2. people responsible for a subgroup and people on their own, from the last
       listed to the first.
- Examples:
  - 500 g + 250 g with delivery, R$ 94.98: R$ 61.99 and R$ 32.99;
  - three people, R$ 85.99 + R$ 8.00 = R$ 93.99: R$ 31.33 each, nothing left over;
  - three people, R$ 85.99 without delivery, B responsible for C:
    - A, then subgroup B + C: A R$ 28.67, B R$ 28.66, C R$ 28.66;
    - subgroup B + C, then A: B R$ 28.67, C R$ 28.66, A R$ 28.66;
  - four people, R$ 99.99 + R$ 8.00 = R$ 107.99, listed as subgroup B + C, then A,
    then D: C R$ 26.99, the others R$ 27.00.
  - two subgroups, B + C + D and then E + F + G (B and E responsible): cheaper
    shares go to G, D, F, C, E and B, in that order.
- Settle when writing the domain document: ties among only some people (e.g.
  500 g, 500 g and 250 g).

### DR-07 — What each role can do
- **Owner:** everything, including managing grants.
- **Editor:** edits the resource and all cards.
- **Participant:** orders only; edits only their own card and subgroup.
- **Viewer:** read only.

### DR-04 — Subgroups and who pays
- A card has a responsible person and optional members.
- Each member either pays for themselves (own bill and paid flag) or is charged
  to the responsible person.

### DR-05 — Order lifecycle
- Grind per line: whole bean or ground; the same coffee can appear on two lines.
- Orders are open or closed; closed orders are locked except for paid flags and
  keep the prices they were closed with (ADR-018).
- Orders can be duplicated; a new order keeps the people and their codes.

### DR-06 — Card codes kept across orders
- A person keeps their card code across orders. The code format is in ADR-019.

### DR-08 — What roasters can see
- Roasters see the consolidated order (coffees, quantities, grind, delivery)
  but not each participant's amounts or payment status.

### DR-09 — Amount charged in each person's Pix code
- Each person's Pix code carries the amount they owe.
