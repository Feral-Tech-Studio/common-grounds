# Common Grounds — ADR and domain rule plan

Working notes to resume the architecture work later. Last updated: 2026-12-22.
Ideas not planned yet are kept in [Backlog.md](../Backlog.md).

## Where things stand

| Item | State |
|---|---|
| ADR-001 — Record architecture decisions | ✅ Written (`accepted`) |
| ADR-002 — Check ADRs in CI | ✅ Written (`accepted`) |
| ADR-003 — Domain rules as living docs with shared, tested examples | ✅ Written (`accepted`) |
| ADR-004 — TypeScript monorepo with pnpm workspaces | ✅ Written (`accepted`) |
| ADR-005 to ADR-027 | ⏳ Planned, listed below |
| DR-01 to DR-09 | ⏳ Planned, listed below |

**Next:** the M2 decisions. The
ADR-003 scripts come with the first domain document.

## Conventions

ADR conventions (location, naming, front matter, statuses, sections and editing
rules) are defined in
[ADR-001](2026-12-21-001-record-architecture-decisions.md) and not repeated here.

- **ADR:** an architecture decision, recorded in `docs/adr/`.
- **DR:** a domain rule, written in a living document under `docs/domain/`, as
  proposed in
  [ADR-003](2026-12-21-003-domain-rules-as-living-docs-with-shared-tested-examples.md).
  `DR-NN` is only an ID for this plan. In the domain documents, rules use their
  own IDs (`P1`, `S1`…).
- Numbers of ADRs that are not written yet are provisional.
- Suggested area tags (free-form, primary first): `process`, `domain`, `access`,
  `platform`, `quality`, `privacy`, `security`, `cost`, `ux`.

## Milestones

| Milestone | Goal |
|---|---|
| M0 — Process | How decisions and domain rules are recorded |
| M1 — Foundation | Monorepo and package manager, needed by all tooling |
| M2 — Core decisions | Money, permissions, guest identity, invite links and hosting, plus the pricing and split rules |
| M3 — Thin slice | One flow working end to end: a guest joins by link, orders and sees their amount |
| M4 — Rest of the MVP | Everything else in the MVP, each ADR written when its decision comes up |
| M5 — v2 | Supplier access, Pix, v1 import, operations |
| M6 — v3 | Live updates |

## Full list

Sorted by milestone, then by number. The notes below follow the same order.

### Architecture decisions

| Nº | Type | Title | Areas | Phase | Milestone | State |
|---|---|---|---|---|---|---|
| ADR-001 | ADR | Record architecture decisions | process | MVP | M0 | ✅ Accepted |
| ADR-002 | ADR | Check ADRs in CI | process, quality | MVP | M0 | ✅ Accepted |
| ADR-003 | ADR | Domain rules as living docs with shared, tested examples | process, quality, domain | MVP | M0 | ✅ Accepted |
| ADR-004 | ADR | TypeScript monorepo with pnpm workspaces | platform | MVP | M1 | ✅ Accepted |
| ADR-005 | ADR | Money in integer cents | platform, domain | MVP | M2 | |
| ADR-006 | ADR | Permission model based on resource grants | access, platform | MVP | M2 | |
| ADR-007 | ADR | Identity of guests who join by link | access, domain | MVP | M2 | |
| ADR-008 | ADR | Host on Railway with Postgres instead of Supabase | platform, cost | MVP | M2 | |
| ADR-009 | ADR | Invite links with role, expiry and revocation | access | MVP | M2 | |
| ADR-010 | ADR | Pricing engine as an isolated package, run in front and back end | platform, domain, quality | MVP | M3 | |
| ADR-011 | ADR | Authentication library: Better Auth | access, platform | MVP | M3 | |
| ADR-012 | ADR | API style: REST + OpenAPI (or tRPC) | platform | MVP | M3 | |
| ADR-013 | ADR | ORM and migrations: Drizzle | platform | MVP | M3 | |
| ADR-014 | ADR | Front end as a PWA (React + Vite) | platform, ux | MVP | M3 | |
| ADR-015 | ADR | Code style and tooling (linter, formatter, EditorConfig) | quality, process | MVP | M3 | |
| ADR-016 | ADR | Testing strategy | quality, access | MVP | M3 | |
| ADR-017 | ADR | CI/CD and preview environments | quality, platform | MVP | M3 | |
| ADR-018 | ADR | Snapshot prices and catalog when an order is closed | platform, domain | MVP | M4 | |
| ADR-019 | ADR | Short public codes, separate from internal IDs | platform, domain | MVP | M4 | |
| ADR-020 | ADR | Observability: OpenTelemetry, Grafana Cloud and Sentry | quality, platform | MVP | M4 | |
| ADR-021 | ADR | AI-assisted development (Claude Code, `CLAUDE.md`) | process | MVP, optional | M4 | |
| ADR-022 | ADR | Compatibility with v1 `CAFE:` codes | domain | v2 | M5 | |
| ADR-023 | ADR | Keeping participants' data from suppliers (privacy and LGPD) | privacy, access | v2 | M5 | |
| ADR-024 | ADR | Postgres instead of Redis (queue, notifications, rate limiting) | platform, cost | v2 | M5 | |
| ADR-025 | ADR | Pix with key and QR code, no bank integration | security, domain | v2 | M5 | |
| ADR-026 | ADR | Backups and restore testing | quality | v2 | M5 | |
| ADR-027 | ADR | Live updates: polling, then SSE | platform, ux | v3 | M6 | |

### Domain rules

| Nº | Type | Title | Document | Phase | Milestone | State |
|---|---|---|---|---|---|---|
| DR-01 | DR | Bag and per-kg prices, delivery fee | `pricing.md` | MVP | M2 | |
| DR-02 | DR | Cost-split modes | `cost-split.md` | MVP | M2 | |
| DR-03 | DR | Rounding and leftover cents | `cost-split.md` | MVP | M2 | |
| DR-07 | DR | What each role can do; participants edit only their own card and subgroup | `permissions.md` | MVP | M2 | |
| DR-04 | DR | Subgroups and who pays | `cost-split.md` | MVP | M4 | |
| DR-05 | DR | Order lifecycle: open, closed, duplicated; grind per line | `orders.md` | MVP | M4 | |
| DR-06 | DR | Card codes kept across orders | `orders.md` | MVP | M4 | |
| DR-08 | DR | What suppliers can see | `permissions.md` | v2 | M5 | |
| DR-09 | DR | Amount charged in each person's Pix code | `payments.md` (new) | v2 | M5 | |

## Open questions

### Process

1. **Package manager:** settled on 2026-12-22 in ADR-004: pnpm, installed with
   mise.
2. **CI validation (ADR-002):** settled on 2026-12-21: one small script, without a
   published site. Built right after ADR-004, without waiting for CI (changed
   on 2026-12-22). The ADR-003 scripts are built with the first domain document
   (decided on 2026-12-22).
3. **Example coverage (ADR-003):** settled on 2026-12-21: coverage applies only
   to documents with an examples file (pricing, cost split, permissions). Rule
   IDs are listed in each domain document's front matter.

### Design

4. **Revoking an invite link:** do guests who already joined lose access? This
   decides whether the grant belongs to the link or to the guest. Settle ADR-006,
   ADR-007 and ADR-009 together.
5. **Card codes:** they are short, appear in links and persist across orders.
   Should ADR-019 state that a code only identifies and never grants access?
6. **Phase of backups and rate limiting:** both are planned for v2 (ADR-026 and
   ADR-024), but the MVP already has real orders and public links. Move backups
   and the rate limiting of login and invite links to the MVP?

## Notes per ADR

Proposed decision, main alternatives and points to settle. Use these as the
starting point when writing each ADR.

### ADR-001 — Record architecture decisions ✅
Written.

### ADR-002 — Check ADRs in CI ✅
Accepted on 2026-12-21: checks only, no generated index. The script was built
on 2026-12-22 (`pnpm adr:check`) and runs locally until CI exists (see ADR-017).

### ADR-003 — Domain rules as living docs with shared, tested examples ✅
Accepted on 2026-12-21 after review: rule IDs in front matter, never reused;
coverage only for documents with an examples file; one generated table per rule;
scripts built with the first domain document and run locally until CI exists.

### ADR-004 — TypeScript monorepo with pnpm workspaces ✅
Accepted on 2026-12-22: a web client and an HTTP API, the API the only way to
the data; the web client a single-page PWA, with server rendering per route
possible later (ADR-014 must allow it). TypeScript and ES modules on Node.js
26, installed with mise; pnpm workspaces, pnpm version only in
`packageManager`.

### ADR-005 — Money in integer cents
- Store every amount as an integer number of cents; never floating point.
- Settle: rounding of per-kg prices that produce fractions of a cent
  (e.g. 250 g at R$ 94.50/kg = R$ 23.625 per bag).
- The rounding of the split is a domain rule: see DR-03.

### ADR-006 — Permission model based on resource grants
- Generic `grants` table: resource type (order, catalog, price table) ×
  resource ID × principal (user or invite link) × role.
- Roles: **owner**, **editor**, **participant**, **viewer**. What each one may do
  is a domain rule: see DR-07.
- Each card has an owner; the API checks ownership on every change.
- Authorization is always enforced in the API; the front end only hides controls.
- Alternatives: Supabase-style row-level security only; hard-coded roles per
  resource type; external authorization service (overkill here).
- See open question 4.

### ADR-007 — Identity of guests who join by link
- A guest opens an invite link, enters a name and gets a lightweight guest
  account. It can later be upgraded to a full account (email or Google) without
  losing its history.
- Example: a participant's relative gets a link and places their own order, or the
  participant orders for them inside their subgroup.
- Settle: whether some links require email; how a guest session is kept
  (cookie lifetime, recovery). See open question 4.

### ADR-008 — Host on Railway with Postgres
- Railway Hobby (~US$ 5/month, fee counts toward usage): API, front end and
  Postgres together, Cloudflare in front (free CDN, TLS, domain).
- Rejected: Supabase Free + Vercel (US$ 0, but free projects pause after a week
  of low activity, and orders are roughly monthly; paid plan from US$ 25/month);
  Neon + Cloudflare (free, no pause, more pieces to run).
- Consequences: auth, permissions and live updates are built in the backend;
  standard Postgres and Docker reduce lock-in.

### ADR-009 — Invite links with role, expiry and revocation
- Invite links are grants tied to a token, with a role and an optional expiry.
- The owner can revoke them at any time.
- See open question 4.

### ADR-010 — Pricing engine as an isolated package
- Pure TypeScript package with no I/O: pricing tiers, per-kg rules and the split.
- Runs in the front end (instant preview) and in the backend (authoritative
  total).
- Unit and property-based tests (fast-check).

### ADR-011 — Authentication library: Better Auth
- Runs inside the backend: email magic link plus Google sign-in; no per-user
  cost or external auth service.
- Alternatives: Supabase Auth (ties hosting to Supabase), Auth.js, Clerk or
  Auth0 (hosted, cost grows with users).

### ADR-012 — API style
- REST with an OpenAPI spec generated from Zod schemas, or tRPC for end-to-end
  types. Record which one and why.
- Backend framework: Hono (or Fastify) on Node.

### ADR-013 — ORM and migrations: Drizzle
- Typed queries, migrations versioned in the repository and run on deploy.
- Alternatives: Prisma, Kysely, raw SQL.

### ADR-014 — Front end as a PWA
- Single-page PWA at first; installable on phones, read-only offline.
- Must allow server or build-time rendering per route later, such as a public
  catalog (ADR-004). Candidates: React Router in framework mode (mature),
  TanStack Start (typed routes, fits TanStack Query, younger), SvelteKit.
  React keeps the path to React Native for a mobile app. Plain React + Vite is
  out: no per-route server rendering without another tool.
- Simplified flows by role: participant (link → name → pick coffees → confirm →
  amount and Pix QR code), organizer (dashboard), supplier (catalog, prices,
  received orders).

### ADR-015 — Code style and tooling
- ESLint + Prettier (or Biome), EditorConfig, format on save; the same checks
  run in CI.
- `.vscode/extensions.json` and `.vscode/settings.json` committed as
  recommendations (VS Code is the chosen editor, but editors are a personal
  choice and not an ADR).
- Git hooks: whether to add a pre-commit hook, for example one that runs
  `domain:check`. Decided here at the latest; built when there is a use for it,
  if the effort is low (see Backlog.md).

### ADR-016 — Testing strategy
- Unit and property-based tests on the pricing engine (Vitest, fast-check).
- Integration tests against a real Postgres (Testcontainers), including a
  permission matrix: every role × every action → allowed or denied.
- E2E with Playwright on the main flows (guest joins by link, organizer closes
  an order).
- Repo scripts' tests (`scripts/*.test.ts`) use `node:test` for now and most
  likely move to Vitest here.

### ADR-017 — CI/CD and preview environments
- GitHub Actions: lint, type check, tests and build on every PR.
- Run `adr:check` (ADR-002), plus `domain:check` and the example tests
  (ADR-003), built earlier: `adr:check` after ADR-004, the domain scripts with
  the first domain document.
- Railway preview environment per PR; automatic deploy on `main`; migrations run
  on deploy.

### ADR-018 — Snapshot prices and catalog when an order is closed
- When an order is closed, it keeps a snapshot of the price table and the catalog
  entries it used. Later changes by the supplier do not affect closed orders.
- Settle: snapshot on close only, or also when an order is created; how to show
  "prices changed since you joined" for open orders.

### ADR-019 — Short public codes, separate from internal IDs
- 5-character codes from an alphabet without ambiguous characters
  (no O/0, I/1/L), separate from internal database IDs.
- Used in links, share messages and imports.
- See open question 5 and DR-06.

### ADR-020 — Observability
- OpenTelemetry in the backend (vendor-neutral).
- Grafana Cloud Free: metrics, logs (Loki) and traces (Tempo); 14-day retention.
- Sentry Developer (free: 5k errors/month, 1 user) for front and back end errors,
  with source maps and release tags.
- Structured JSON logs (pino) with a request ID shared by logs, traces and Sentry.
- Health check plus a free uptime monitor.
- Rejected: self-hosted ELK/Kibana (Elasticsearch needs several GB of RAM, more
  than the whole app costs); New Relic (good free tier, but pick one path).

### ADR-021 — AI-assisted development (optional)
- Only if AI becomes part of the process: Claude Code in VS Code, a `CLAUDE.md`
  kept up to date with the stack, conventions and ADR rules, and mandatory human
  review of generated changes.

### ADR-022 — Compatibility with v1 `CAFE:` codes
- Import v1 share codes (person, order, catalog, prices, all orders) as a
  migration path.

### ADR-023 — Keeping participants' data from suppliers
- How the API keeps participants' personal data out of what suppliers receive,
  and what LGPD requires. What suppliers can see is a domain rule: see DR-08.

### ADR-024 — Postgres instead of Redis
- `LISTEN/NOTIFY` for notifications, pg-boss for background jobs, a table for
  rate limiting (login and invite links).
- Add Redis only when there is a concrete need, recorded in a new ADR.
- See open question 6.

### ADR-025 — Pix with key and QR code
- Generate the Pix "copia e cola" payload and QR code in the front end; no bank
  integration. The amount is a domain rule: see DR-09.
- Settle: where the Pix key is stored and who can see it (security).

### ADR-026 — Backups and restore testing
- Automatic Postgres backups and a documented restore test, repeated
  periodically.
- See open question 6.

### ADR-027 — Live updates
- Start with polling (every 10–20 s). Later, Server-Sent Events: writes stay on
  the normal API and SSE only notifies "order X changed".
- Postgres `LISTEN/NOTIFY` fans out events across replicas.
- WebSockets rejected: two-way, field-level real-time editing is not needed.

## Notes per domain rule

Starting point for the documents in `docs/domain/`.

### DR-01 — Bag and per-kg prices, delivery fee
- Less than 1 kg or up to 4 bags of 250 g, priced by bag:
  - 250 g bags:
    - 1 bag: R$ 35.99;
    - 2 bags: R$ 59.89;
    - 3 bags: R$ 85.99;
    - 4 bags: R$ 99.99.
  - A single 500 g bag: R$ 50.99;
  - 500 g + 250 g: the sum of the two bag prices, R$ 86.98.
- Otherwise, priced by the group's total kg. This includes exactly 1 kg made of
  anything other than 4 bags of 250 g (R$ 95.99):
  - 1 kg: R$ 95.99/kg;
  - 2 kg: R$ 94.50/kg;
  - 5 kg: R$ 92.50/kg.
- Delivery in Belo Horizonte: R$ 8.00.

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

### DR-08 — What suppliers can see
- Suppliers see the consolidated order (coffees, quantities, grind, delivery)
  but not each participant's amounts or payment status.

### DR-09 — Amount charged in each person's Pix code
- Each person's Pix code carries the amount they owe.

## Stack summary

| Layer | Choice |
|---|---|
| Language | TypeScript, ES modules |
| Runtime | Node.js 26 (Active LTS), installed with mise |
| Monorepo | pnpm 12 workspaces (ADR-004) |
| Front end | PWA, per-route server rendering possible later: React Router framework mode or TanStack Start (ADR-014) |
| Backend | Hono (or Fastify) on Node |
| Database | Postgres on Railway + Drizzle |
| Auth | Better Auth (magic link + Google, guest accounts) |
| Validation | Zod, shared between front and back end |
| Tests | Vitest, fast-check, Testcontainers, Playwright |
| Hosting | Railway (~US$ 5/month) + Cloudflare |
| Observability | OpenTelemetry, Grafana Cloud Free, Sentry Developer |
| Editor | VS Code (installed from Microsoft's .deb on Ubuntu) |
