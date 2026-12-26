---
id: ADR-007
title: Pricing rules as graphs, applied in two passes
status: accepted
date: 2026-12-26
supersedes: []
superseded_by: null
tags: [domain, platform]
---

# ADR-007 — Pricing rules as graphs, applied in two passes

## Context

Each roaster has their own prices and their own conditions for when each price
applies. Code written for one roaster's rules does not fit the next one.

What the rules mean is in the domain documents
[001 — Pricing](../domain/2026-12-23-001-pricing.md) and
[002 — Cost split](../domain/2026-12-24-002-cost-split.md); this ADR decides
how they are represented and run. The engines live in `packages/pricing`, with
no I/O ([ADR-004](2026-12-22-004-typescript-monorepo-with-pnpm-workspaces.md)),
so the frontend can preview a price and the API has the final word.

Some rules need the price of the group order first, such as free delivery above
an amount, so not every condition can be checked before pricing.

## Decision

```mermaid
flowchart LR
    subgraph inputs [Inputs]
        before[/"Before-price rules"/]:::input
        order[/"Group order:<br>weight, bags, city"/]:::input
        after[/"After-price rules"/]:::input
        people[/"People, their items,<br>delivery split"/]:::input
    end

    subgraph engine [Pricing engine]
        pass1["<b>Price engine</b><br>pass 1: before price"]
        pass2["<b>Price engine</b><br>pass 2: after price"]
        split["<b>Cost split engine</b>"]
        pass1 --> pass2
        pass2 --> split
    end

    subgraph outputs [Outputs]
        price(["Order price,<br>breakdown"]):::output
        final(["Final price,<br>breakdown"]):::output
        rejected(["Rejected: reason,<br>breakdown so far"]):::output
        shares(["Share per person,<br>breakdown"]):::output
    end

    before --> pass1
    order --> pass1
    order --> pass2
    after --> pass2
    people --> split
    pass1 --> price
    pass2 --> final
    split --> shares
    engine -.->|any step| rejected

    classDef input fill:#dbeafe,stroke:#1d4ed8,color:#111
    classDef output fill:#dcfce7,stroke:#15803d,color:#111
```

The **pricing engine** is the whole of `packages/pricing`: the price engine and
the cost split engine. Each step also hands its prices and breakdowns to the
next. Any step may reject the group order: the engine stops there and returns
what it has so far.

### Pricing rules

A roaster's pricing rules are two **graphs**:

- **before-price rules** set the order price; their conditions read only the
  group order, such as its weight and bags;
- **after-price rules** adjust it, such as the delivery fee; their conditions
  may also read the order price. This graph may be empty.

A graph has a root and nodes. A node has an optional rule and an ordered list of
next nodes, each with an optional condition. The first condition met is
followed; no condition means otherwise, and comes last.

Graphs are stored as **data**, never as functions. Each names rule types and
conditions the engine knows. The format is the one in the examples,
[001-pricing.yml](../domain/examples/001-pricing.yml).

### Price engine

Takes a group order and its pricing rules, and runs two passes:

| Pass | Conditions read | Path | Output |
|---|---|---|---|
| 1. Before price | Group order | Before-price path | Order price and breakdown |
| 2. After price | Group order and order price | After-price path | Final price and breakdown |

Each pass **navigates first, then applies**: it follows the graph from the root
to get a path, then applies the path's rules in order. A breakdown is the path
with what each rule added. Conditions in the second pass always read the order
price from the first, not the adjustments made so far.

Any node, in either pass, may **reject** the group order, such as when it is
below a roaster's minimum weight or delivery is unavailable. The engine stops at
that node. Rejection is a normal result, not an error. The engine always
returns:

- a status, priced or rejected;
- the breakdown up to that point, and the prices already set;
- when rejected, the reason, so the group can see why: a **code and its values**,
  such as `no_delivery` and the city, never text. The user interface turns it
  into a message in the reader's language.

The engine never changes the group order: what a rejection does to it is up to
the caller.

### Cost split engine

Takes the prices and breakdowns, the people in the group order with what each
one ordered, and how the group splits each adjustment. Returns each person's
share, with its own breakdown. The before-price breakdown tells it how to split
the order price: by bag or by weight.

How the delivery fee is split is set on the **group order**, not in the pricing
rules: the roaster delivers to one address, and dividing the cost concerns only
the group. There are three methods, which later after-price adjustments can use
too: equally, proportionally, or by a list of people and amounts. Their meaning
is in domain rule 002-004.

It may also **reject** the group order, with a reason in the same form, when the
split cannot be done, such as when the listed amounts do not add up to the delivery fee. The
prices already set stay valid and are still returned.

### Checks on save

Pricing rules are rejected when a graph has a cycle or a next node that does
not exist, or when a before-price path neither sets exactly one price nor
rejects the group order.

## Alternatives considered

- **Fixed rules with settings per roaster**, such as a weight limit for bag
  prices. Simpler, but every new kind of condition changes the code, and some
  settings left group orders without a price.
- **An ordered list of rules**, the first that applies wins. Enough for today's
  rules, but it cannot share or chain steps once rules combine.
- **Rules as functions.** Most flexible, but they cannot be edited in the app,
  stored or kept in a group order's snapshot.
- **One pass, applying each rule while navigating.** Conditions could read the
  running price, but the result would depend on rule order in ways that are
  hard to see, and paths could not be tested without prices.

## Consequences

- A new roaster needs data, not code; only a new rule type or kind of condition
  changes the engine.
- Navigation and price calculation are tested separately, against the examples
  of the domain documents.
- Every price can be explained from its breakdown.
- A condition cannot depend on an earlier adjustment in the same pass. If a rule
  ever needs that, this decision is revisited.
- Graphs are harder to edit than a price table; the app needs a simple form for
  common cases.
- Stored graphs and snapshots outlive engine versions, so changes to the format
  must keep reading the old ones or migrate them.
