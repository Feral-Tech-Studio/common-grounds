# Common Grounds — ADR notes

> **Working notes:** they may be outdated or misleading, and only give the
> broader picture. The written ADRs, domain documents, domain rules and their
> examples are what counts.

Notes for each ADR in [Planned.md](Planned.md), in the same order. For a
planned ADR: the proposed decision, main alternatives and points to settle, as
the starting point for writing it. For a written ADR: a short summary; the ADR
itself has the details and wins if the two differ.

### [ADR-001 — Record architecture decisions](2026-12-21-001-record-architecture-decisions.md) ✅
Accepted on 2026-12-21.
- ADRs for decisions worth documenting, in `docs/adr/`.
- Files `YYYY-MM-DD-NNN-short-title.md`: lowercase short title, unique number.
- Accepted ADRs are edited only to correct, clarify or refine them; a different
  decision needs a new ADR. History entry only when a change needs explaining.

### [ADR-002 — Check ADRs in CI](2026-12-21-002-check-adrs-in-ci.md) ✅
Accepted on 2026-12-21.
- `pnpm adr:check` checks file names, front matter, field types and
  supersedes links; changes nothing.
- Built on 2026-12-22; runs locally until CI exists (CI/CD ADR).
- No generated index.

### [ADR-003 — Domain rules as living docs with shared, tested examples](2026-12-21-003-domain-rules-as-living-docs-with-shared-tested-examples.md) ✅
Accepted on 2026-12-21.
- Domain rules in `docs/domain/`, files named like ADRs, no front matter.
- Rule IDs `NNN-RRR` in `###` headings, never reused.
- Examples in YAML, grouped by rule, read by the tests; one generated table per
  rule, with optional `columns` and `format`.
- Example coverage only for documents with examples.
- `pnpm domain:check` and `pnpm domain:render` built on 2026-12-23 with the
  first domain document, [001 pricing](../domain/2026-12-23-001-pricing.md);
  run locally until CI exists (CI/CD ADR).

### [ADR-004 — TypeScript monorepo with pnpm workspaces](2026-12-22-004-typescript-monorepo-with-pnpm-workspaces.md) ✅
Accepted on 2026-12-22.
- Strict TypeScript, ES modules, Node.js 26 installed with mise.
- pnpm workspaces; pnpm version only in `packageManager`.

### [ADR-005 — Web client and HTTP API](2026-12-23-005-web-client-and-http-api.md) ✅
Accepted on 2026-12-23; split from ADR-004.
- Web client + HTTP API; the API is the only way to the data.
- Single-page PWA first; per-route server rendering possible later.

### Money in integer cents
- Store every amount as an integer number of cents; never floating point.
- Per-kg group order totals are rounded up to the cent (domain rule `001-002`).
- Settle: rounding of per-bag shares that produce fractions of a cent
  (e.g. 250 g at R$ 94.50/kg = R$ 23.625 per bag).
- The rounding of the split is a domain rule: see [Rounding and leftover cents](../domain/Notes.md#rounding-and-leftover-cents).

### Permission model based on resource grants
- Generic `grants` table: resource type (group order, card, menu, pricing
  rules) × resource ID × principal (user or invite link) × role.
- Card holder and member grants are on the card, and let them view its group
  order. A member's grant covers only their own personal order.
- Public resources: a `public` flag on the resource, not a grant; anyone may
  read it, and it is listed and searchable.
- Roles: **owner**, **editor**, **viewer**, **card holder**, **member**. What
  each one may do is a domain rule: see [What each role can do](../domain/Notes.md#what-each-role-can-do).
- Authorization, as the role rules define it, is always enforced in the API;
  the frontend only hides controls.
- Alternatives: Supabase-style row-level security only; hard-coded roles per
  resource type; external authorization service (overkill here).
- See open question 1 in [Planned.md](Planned.md#open-questions).

### Identity of guests who join by link
- A guest opens an invite link, enters a name and gets a lightweight guest
  account. It can later be upgraded to a full account (email or Google) without
  losing its history.
- Example: a card holder's relative gets a link and places their own personal
  order, or the card holder adds a personal order for them on their card.
- Settle: whether some links require email; how a guest session is kept
  (cookie lifetime, recovery). See open question 1 in [Planned.md](Planned.md#open-questions).

### Host on Railway with Postgres
- Railway Hobby (~US$ 5/month, fee counts toward usage): API, frontend and
  Postgres together, Cloudflare in front (free CDN, TLS, domain).
- Rejected: Supabase Free + Vercel (US$ 0, but free projects pause after a week
  of low activity, and group orders are roughly monthly; paid plan from
  US$ 25/month);
  Neon + Cloudflare (free, no pause, more pieces to run).
- Consequences: auth, permissions and live updates are built in the backend;
  standard Postgres and Docker reduce lock-in.

### Invite links with role, expiry and revocation
- Invite links are grants tied to a token, with a role and an optional expiry.
- The owner can revoke them at any time. Joining gives the person their own
  grant, so revoking a link only stops new joins (open question 1, settled).

### Pricing engine as an isolated package
- Pure TypeScript package with no I/O: pricing tiers, per-kg rules and the split.
- Runs in the frontend (instant preview) and in the backend (authoritative
  total).
- Unit and property-based tests (fast-check).

### Authentication library: Better Auth
- Runs inside the backend: email magic link plus Google sign-in; no per-user
  cost or external auth service.
- Alternatives: Supabase Auth (ties hosting to Supabase), Auth.js, Clerk or
  Auth0 (hosted, cost grows with users).

### API style
- REST with an OpenAPI spec generated from Zod schemas, or tRPC for end-to-end
  types. Record which one and why.
- Backend framework: Hono (or Fastify) on Node.

### ORM and migrations: Drizzle
- Typed queries, migrations versioned in the repository and run on deploy.
- Alternatives: Prisma, Kysely, raw SQL.

### Frontend framework
- Single-page PWA at first; installable on phones, read-only offline.
- Must allow server or build-time rendering per route later, such as a public
  menu (ADR-005). Candidates: React Router in framework mode (mature),
  TanStack Start (typed routes, fits TanStack Query, younger), SvelteKit.
  React keeps the path to React Native for a mobile app. Plain React + Vite is
  out: no per-route server rendering without another tool.
- Simplified flows by role: card holder or member (link → name → pick coffees → confirm →
  amount and Pix QR code), organizer (dashboard), roaster (menu, pricing
  rules, received group orders).

### Code style and tooling
- ESLint + Prettier (or Biome), EditorConfig, format on save; the same checks
  run in CI.
- `.vscode/extensions.json` and `.vscode/settings.json` committed as
  recommendations (VS Code is the chosen editor, but editors are a personal
  choice and not an ADR).
- Git hooks: whether to add a pre-commit hook, for example one that runs
  `domain:check`. Decided here at the latest; built when there is a use for it,
  if the effort is low (see Backlog.md).

### Testing strategy
- Unit and property-based tests on the pricing engine (Vitest, fast-check).
- Integration tests against a real Postgres (Testcontainers), including a
  permission matrix: every role × every action → allowed or denied.
- E2E with Playwright on the main flows (guest joins by link, organizer closes
  a group order).
- Repo scripts' tests (`scripts/*.test.ts`) use `node:test` for now and most
  likely move to Vitest here.

### CI/CD and preview environments
- GitHub Actions: lint, type check, tests and build on every PR.
- Run `adr:check` (ADR-002), plus `domain:check` and the example tests
  (ADR-003), built earlier: `adr:check` after ADR-004, the domain scripts with
  the first domain document.
- Railway preview environment per PR; automatic deploy on `main`; migrations run
  on deploy.

### Snapshot pricing rules and menu when a group order is issued
- When a group order is issued, it keeps a snapshot of the pricing rules and
  the menu entries it used. Later changes by the roaster do not affect it.
- Settle: snapshot on issue only, or also when a group order is created; how
  to show "prices changed since you joined" for open group orders.

### Short public codes, separate from internal IDs
- 5-character codes from an alphabet without ambiguous characters
  (no O/0, I/1/L), separate from internal database IDs.
- Used in links, share messages and imports.
- See open question 2 in [Planned.md](Planned.md#open-questions) and [Card codes kept across group orders](../domain/Notes.md#card-codes-kept-across-group-orders).

### Observability
- OpenTelemetry in the backend (vendor-neutral).
- Grafana Cloud Free: metrics, logs (Loki) and traces (Tempo); 14-day retention.
- Sentry Developer (free: 5k errors/month, 1 user) for frontend and backend errors,
  with source maps and release tags.
- Structured JSON logs (pino) with a request ID shared by logs, traces and Sentry.
- Health check plus a free uptime monitor.
- Rejected: self-hosted ELK/Kibana (Elasticsearch needs several GB of RAM, more
  than the whole app costs); New Relic (good free tier, but pick one path).

### AI-assisted development (optional)
- Only if AI becomes part of the process: Claude Code in VS Code, a `CLAUDE.md`
  kept up to date with the stack, conventions and ADR rules, and mandatory human
  review of generated changes.

### Compatibility with v1 `CAFE:` codes
- Import v1 share codes (person, order, catalog, prices, all orders) as a
  migration path.

### Keeping personal data from roasters
- How the API keeps the personal data of the people in a group order out of what roasters receive,
  and what LGPD requires. What roasters can see is a domain rule: see [What roasters can see](../domain/Notes.md#what-roasters-can-see).

### Postgres instead of Redis
- `LISTEN/NOTIFY` for notifications, pg-boss for background jobs, a table for
  rate limiting (login and invite links).
- Add Redis only when there is a concrete need, recorded in a new ADR.
- See open question 3 in [Planned.md](Planned.md#open-questions).

### Pix with key and QR code
- Generate the Pix "copia e cola" payload and QR code in the frontend; no bank
  integration. The amount is a domain rule: see [Amount charged in each person's Pix code](../domain/Notes.md#amount-charged-in-each-persons-pix-code).
- Settle: where the Pix key is stored and who can see it (security).

### Backups and restore testing
- Automatic Postgres backups and a documented restore test, repeated
  periodically.
- See open question 3 in [Planned.md](Planned.md#open-questions).

### Live updates
- Start with polling (every 10–20 s). Later, Server-Sent Events: writes stay on
  the normal API and SSE only notifies "group order X changed".
- Postgres `LISTEN/NOTIFY` fans out events across replicas.
- WebSockets rejected: two-way, field-level real-time editing is not needed.
