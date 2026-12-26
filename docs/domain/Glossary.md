# Common Grounds — glossary

> **Working notes:** they may be outdated or misleading, and only give the
> broader picture. The written ADRs, domain documents, domain rules and their
> examples are what counts.

Terms used in the docs and the code. Their translations for the app's text are in
[locales/](locales/), one file per language:
[Brazilian Portuguese](locales/pt-BR.md).

Three kinds of terms are kept apart:

- a **role** is what a grant allows a user to do on one resource;
- a **persona** is how a user uses the app;
- an **identity type** is how a user is known to the app.

## Resources

- **Resource:** anything a user owns and shares through grants: a group
  order, a card, a menu or pricing rules.
- **Public resource:** a menu or pricing rules made public: anyone can view
  it by link, read only, without a grant. Public resources are also listed
  and searchable. Group orders are never public.
- **Menu:** the coffees a roaster sells.
- **Pricing rules:** bag prices, per-kg tiers, the conditions that decide
  which of the two applies, and the delivery fee
  ([001 — Pricing](2026-12-23-001-pricing.md)).

## Group order

A group order is split into cards, a card into personal orders, and a
personal order into lines:

```text
Group order
└── Card               one per card holder
    ├── Personal order   the card holder's own
    │   └── Line
    └── Personal order   optional, one per other person on the card
        └── Line
```

- **Group order:** the resource: coffee ordered together from one roaster's
  menu and pricing rules. Never shortened to *order*.
- **Card:** a card holder's part of the group order: their personal order and
  any other personal orders they add or invite members for.
- **Subgroup:** a card with more than one personal order.
- **Subgroup member:** every person on a subgroup card except the card
  holder, whether invited as a member or added by name only. The card holder
  counts as outside the subgroup (as in rule 002-001).
- **Person:** whoever a personal order is for: the card holder, a member, or
  someone the card holder adds by name without inviting them (such as a
  relative who does not use the app).
- **Personal order:** what one person orders in the group order.
- **Line:** one coffee, bag size, quantity and grind in a personal order.
- **Roaster label:** how a personal order is shown to the roaster: a custom
  label, such as "Koala", or else an anonymous one, such as A or A-2. Never a
  name unless someone sets it as their label.
- **Bill:** what one payer owes: the card holder's bill covers the personal
  orders charged to them; a subgroup member who pays their own has their own
  bill. Status: unpaid, sent (the payer reports it), received (the owner or an
  editor confirms).

## Roles

Granted per resource. A role includes everything the roles it lists can do.

- **Owner:** everything, including managing grants. Includes editor.
- **Editor:** edits the resource. In a group order, a co-organizer: everything
  the owner does except managing the owner's and editors' grants, downgrading
  people and deleting the group order. Includes viewer.
- **Viewer:** reads the resource only.
- **Card holder** (group orders only): edits only their own card, all its
  personal orders included. May add personal orders for other people, and
  invite members to it. Invited by the group order's owner or an editor.
  Includes viewer. An owner or editor may also be a card holder. Replaces the
  former terms *participant* and *buyer*.
- **Member** (group orders only): a person on a card holder's card, invited by
  that card holder. Edits only their own personal order; sees the whole group
  order. Cannot invite members or create subgroups.

## Personas

- **Organizer:** a user who owns a group order.
- **Roaster:** a user who owns a menu and pricing rules. Stands for the real
  roaster, who may never use the app: the organizer can just show them the
  group order. A real roaster may also sign up.

## Identity types

- **Guest:** a lightweight account created from an invite link with only a
  name. Can be upgraded to a full account without losing its history.
- **Full account:** an account signed in with email or Google.
