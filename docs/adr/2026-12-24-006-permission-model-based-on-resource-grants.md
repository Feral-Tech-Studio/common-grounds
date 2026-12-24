---
id: ADR-006
title: Permission model based on resource grants
status: accepted
date: 2026-12-24
supersedes: []
superseded_by: null
tags: [access, platform]
---

# ADR-006 — Permission model based on resource grants

## Context

Group orders, menus and pricing rules are owned by users and shared with
others: co-organizers, card holders, their members, roaster staff. Each
resource has its own people, and one user can hold different roles on
different resources. Most people join by invite link, many as guests.

What each role may do is a domain rule,
[003 — Permissions](../domain/2026-12-24-003-permissions.md); this ADR decides
how the API stores and checks it. The API is the only way to the data
([ADR-005](2026-12-23-005-web-client-and-http-api.md)).

## Decision

- A generic **`grants` table**: resource × user × role. Resource types:
  group order, card, menu, pricing rules. Roles: owner, editor, viewer, card
  holder, member.
- **One foreign key column per resource type** in `grants`, with a check
  that exactly one is set. Deleting a resource deletes its grants.
- The principal is always a **user**, guests included. An invite link is not a
  grant: joining by link creates a grant for the person who joins, so
  revoking a link only stops new joins.
- **Cards are resources.** Card holder and member grants are on the card, and
  let their holders read its group order. A member's grant covers only their
  own personal order.
- **One owner** per resource, held as a grant; transferring ownership moves it.
- **Public** is a flag on menus and pricing rules, not a grant. Group orders
  are never public.
- A group order gives everyone in it read access to the menu and pricing rules
  it uses, as of its snapshot, without a grant on them.
- In turn, the owner and editors of a menu and pricing rules read the
  consolidated order of the group orders that use them, without a grant on
  those group orders and without their people's data.
- **Checked in the API** on every request, through one authorization module
  that denies by default. The frontend only hides controls.
- The module is tested against the permission matrix in
  [003-permissions.yml](../domain/examples/003-permissions.yml)
  ([ADR-003](2026-12-21-003-domain-rules-as-living-docs-with-shared-tested-examples.md)).

## Alternatives considered

- **Postgres row-level security only.** Rules live in SQL policies, hard to
  test against the matrix; state-dependent rules (open, issued) get complex.
- **Roles hard-coded per resource type**, such as an `owner_id` and an
  `editors` column on each table. Simple at first, but every sharing feature
  is built again for each resource.
- **A resource type and ID pair** in `grants`. No foreign keys: deleting a
  resource leaves its grants behind unless code removes them.
- **A shared `resources` table** that every resource and grant points to.
  Consistent too, but every resource needs an extra row and a join.
- **External authorization service**, such as OpenFGA or SpiceDB. Another
  service to run and keep in sync, for a handful of resource types.

## Consequences

- Sharing, invites, removal and transfer work the same way for every
  resource type.
- One place to audit and test every permission.
- Group order state (open, issued, closed) also limits actions, so the module
  reads the resource, not only the grant.
- Every list query must filter by grants; a missed filter leaks data. The
  module provides the filtered queries, and integration tests cover them.
- A new resource type adds a column to `grants` and changes its check.

## History

- 2026-12-24 — One foreign key column per resource type instead of a
  resource type and ID pair, so the database keeps grants consistent with
  their resources.
