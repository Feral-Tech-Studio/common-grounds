---
id: ADR-008
title: Money in integer minor units
status: accepted
date: 2026-12-26
supersedes: []
superseded_by: null
tags: [platform, domain]
---

# ADR-008 — Money in integer minor units

## Context

Prices, fees and shares pass through the database, the API, the pricing engine
and the web client. All four must agree exactly, and the shares of a group order
must add up to its total.

Binary floating point cannot represent most decimal amounts: in JavaScript,
`0.1 + 0.2` is not `0.3`. The error is small, but rounding down can turn it into
a whole cent.

Some calculations also produce fractions of a cent: three bags sharing R$ 85.99
cost R$ 28.6633… each. When to round is a domain rule: per-kg totals are rounded
up (001-002, in [001 — Pricing](../domain/2026-12-23-001-pricing.md)), and each
person's share is rounded down once, after adding their items and their part of
the delivery fee (002-001, in
[002 — Cost split](../domain/2026-12-24-002-cost-split.md)). This ADR decides how
amounts are represented and calculated so that those rules hold exactly.

Roasters may sell in different currencies, and not all of them have cents: the
Japanese yen has no smaller unit.

## Decision

Every amount of money is an **integer number of minor units**, the smallest unit
of its currency: R$ 85.99 is `8599`, and ¥ 1,200 is `1200`.

| Where | Representation |
|---|---|
| TypeScript | `number` holding an integer, with its own type, `MinorUnits` |
| Database | Postgres `bigint` column, read as a `number` |
| API | JSON integer |
| Domain examples | Integer, as in [ADR-003](2026-12-21-003-domain-rules-as-living-docs-with-shared-tested-examples.md) |

### Storage

**Amounts are stored in Postgres `bigint` columns, never `integer`.** An
`integer` holds up to about 2.1 billion minor units. That is R$ 21 million, but
only 21 million Indonesian rupiah, which a large group order could exceed.

The API reads these columns as a TypeScript `number`, not as a TypeScript
`bigint`: a `number` is exact up to about 9 quadrillion, and JSON can carry it. A
value above that limit is an error, never rounded.

### Currency

- **Pricing rules have one currency**, an ISO 4217 code such as `BRL`, and every
  amount in them is in it. A group order takes the currency of its pricing
  rules, for its total, delivery fee and shares.
- The currency is stored once on each of them, not with every amount. The API
  returns it next to the amounts.
- **No conversion** between currencies, and no totals across them.
- Supported currencies are a list in the code, with the number of decimals of
  each, starting with `BRL`.

### Calculation

- **`MinorUnits` is a distinct type**, so a plain number, such as a weight in
  grams, cannot be passed as money by mistake. Input from outside, such as API
  requests, is checked to be an integer before it becomes `MinorUnits`.
- **Fractions of a minor unit exist only inside the pricing engine**, as exact
  fractions: a `bigint` numerator and denominator. They are rounded only where a
  domain rule says so, and never stored or returned.
- The engine rounds to whole minor units and needs no other knowledge of the
  currency.

### Display and input

Conversion to and from the usual notation, such as `R$ 85,99`, happens only in
the user interface. The currency sets the decimals; the reader's locale sets the
separators and the position of the symbol. Typed amounts are read from their
digits, never through a floating point number.

## Alternatives considered

- **Floating point amounts.** Simplest to write, but rounding errors reach the
  totals.
- **Postgres `numeric` and a decimal library.** Exact for decimals, but a third
  of a cent still has no exact value, and JSON and JavaScript have no decimal
  type, so every boundary needs a conversion.
- **Hundredths for every currency.** One rule for all, but it allows amounts that
  cannot be paid, such as half a yen, and does not fit currencies with three
  decimals.
- **Rounding each step.** No fractions needed, but it rounds more than once,
  which contradicts rule 002-001.
- **`bigint` for every amount in TypeScript.** JSON cannot carry it without
  conversion, and amounts here are far below the limit of exact integers in a
  `number`.
- **Postgres `integer`.** Half the size, but too small for currencies with low
  unit values, and changing the column type later means a migration.
- **A currency with every amount.** Repeats the same value and allows a group
  order that mixes currencies.
- **Brazilian real only.** Simpler, but adding a currency later means changing
  stored data and the API.

## Consequences

- Amounts are added and compared exactly, and are the same in every layer.
- A new currency needs an entry in the list, not a migration.
- The pricing engine needs a small fraction helper, with its own tests.
- Anyone reading the database or the API sees `8599`, not `85.99`, and must read
  the currency to know what it is worth.
- The types do not stop amounts of two currencies from being added; keeping one
  currency per group order does.
- Changing the currency of pricing rules changes what every price in them means,
  so the app must ask for the prices again.
