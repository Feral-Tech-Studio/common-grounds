# Common Grounds — ADR plan

Working notes to resume the architecture work later. Last updated: 2026-12-23.
Ideas not planned yet are kept in [Backlog.md](../Backlog.md); notes for each
ADR in [Notes.md](Notes.md). Domain rules are planned in
[docs/domain/Planned.md](../domain/Planned.md).

## Where things stand

| Item | State |
|---|---|
| ADR-001 — Record architecture decisions | ✅ Written (`accepted`) |
| ADR-002 — Check ADRs in CI | ✅ Written (`accepted`) |
| ADR-003 — Domain rules as living docs with shared, tested examples | ✅ Written (`accepted`) |
| ADR-004 — TypeScript monorepo with pnpm workspaces | ✅ Written (`accepted`) |
| ADR-005 — Web client and HTTP API | ✅ Written (`accepted`) |
| Other ADRs | ⏳ Planned, listed below |
| Domain document 001 — Pricing | ✅ Written, [001 pricing](../domain/2026-12-23-001-pricing.md) |
| Other domain rules | ⏳ Planned, in [docs/domain/Planned.md](../domain/Planned.md) |

**Next:** the M2 decisions.

## Conventions

ADR conventions (location, naming, front matter, statuses, sections and editing
rules) are defined in
[ADR-001](2026-12-21-001-record-architecture-decisions.md) and not repeated here.

- **ADR:** an architecture decision, recorded in `docs/adr/`.
- **DR:** a domain rule, planned in
  [docs/domain/Planned.md](../domain/Planned.md).
- Planned ADRs have no number; each gets the next free one when written.
- Suggested area tags (free-form, primary first): `process`, `documentation`,
  `domain`, `access`, `platform`, `quality`, `privacy`, `security`, `cost`,
  `ux`.

## Milestones

| Milestone | Goal |
|---|---|
| M0 — Process | How decisions and domain rules are recorded |
| M1 — Foundation | Monorepo and package manager, needed by all tooling; application shape |
| M2 — Core decisions | Money, permissions, guest identity, invite links and hosting, plus the pricing and split rules |
| M3 — Thin slice | One flow working end to end: a guest joins by link, orders and sees their amount |
| M4 — Rest of the MVP | Everything else in the MVP, each ADR written when its decision comes up |
| M5 — v2 | Roaster access, Pix, v1 import, operations |
| M6 — v3 | Live updates |

## Full list

Sorted by milestone, then in the order to write them. The notes in [Notes.md](Notes.md) follow
the same order.

| Nº | Type | Title | Areas | Phase | Milestone | State |
|---|---|---|---|---|---|---|
| ADR-001 | ADR | Record architecture decisions | process | MVP | M0 | ✅ Accepted |
| ADR-002 | ADR | Check ADRs in CI | process, quality | MVP | M0 | ✅ Accepted |
| ADR-003 | ADR | Domain rules as living docs with shared, tested examples | process, quality, domain | MVP | M0 | ✅ Accepted |
| ADR-004 | ADR | TypeScript monorepo with pnpm workspaces | platform | MVP | M1 | ✅ Accepted |
| ADR-005 | ADR | Web client and HTTP API | platform | MVP | M1 | ✅ Accepted |
| | ADR | Money in integer cents | platform, domain | MVP | M2 | |
| | ADR | Permission model based on resource grants | access, platform | MVP | M2 | |
| | ADR | Identity of guests who join by link | access, domain | MVP | M2 | |
| | ADR | Host on Railway with Postgres instead of Supabase | platform, cost | MVP | M2 | |
| | ADR | Invite links with role, expiry and revocation | access | MVP | M2 | |
| | ADR | Pricing engine as an isolated package, run in front and back end | platform, domain, quality | MVP | M3 | |
| | ADR | Authentication library: Better Auth | access, platform | MVP | M3 | |
| | ADR | API style: REST + OpenAPI (or tRPC) | platform | MVP | M3 | |
| | ADR | ORM and migrations: Drizzle | platform | MVP | M3 | |
| | ADR | Front end framework | platform, ux | MVP | M3 | |
| | ADR | Code style and tooling (linter, formatter, EditorConfig) | quality, process | MVP | M3 | |
| | ADR | Testing strategy | quality, access | MVP | M3 | |
| | ADR | CI/CD and preview environments | quality, platform | MVP | M3 | |
| | ADR | Snapshot pricing rules and menu when an order is closed | platform, domain | MVP | M4 | |
| | ADR | Short public codes, separate from internal IDs | platform, domain | MVP | M4 | |
| | ADR | Observability: OpenTelemetry, Grafana Cloud and Sentry | quality, platform | MVP | M4 | |
| | ADR | AI-assisted development (Claude Code, `CLAUDE.md`) | process | MVP, optional | M4 | |
| | ADR | Compatibility with v1 `CAFE:` codes | domain | v2 | M5 | |
| | ADR | Keeping participants' data from roasters (privacy and LGPD) | privacy, access | v2 | M5 | |
| | ADR | Postgres instead of Redis (queue, notifications, rate limiting) | platform, cost | v2 | M5 | |
| | ADR | Pix with key and QR code, no bank integration | security, domain | v2 | M5 | |
| | ADR | Backups and restore testing | quality | v2 | M5 | |
| | ADR | Live updates: polling, then SSE | platform, ux | v3 | M6 | |

## Open questions

1. **Revoking an invite link:** do guests who already joined lose access? This
   decides whether the grant belongs to the link or to the guest. Settle the
   permission model, guest identity and invite link ADRs together.
2. **Card codes:** they are short, appear in links and persist across orders.
   Should the public codes ADR state that a code only identifies and never grants access?
3. **Phase of backups and rate limiting:** both are planned for v2 (backups ADR
   and Postgres instead of Redis ADR), but the MVP already has real orders and public links. Move backups
   and the rate limiting of login and invite links to the MVP?

## Stack summary

| Layer | Choice |
|---|---|
| Language | TypeScript, ES modules |
| Runtime | Node.js 26 (Active LTS), installed with mise |
| Monorepo | pnpm 12 workspaces (ADR-004) |
| Front end | PWA, per-route server rendering possible later (ADR-005): React Router framework mode or TanStack Start |
| Backend | Hono (or Fastify) on Node |
| Database | Postgres on Railway + Drizzle |
| Auth | Better Auth (magic link + Google, guest accounts) |
| Validation | Zod, shared between front and back end |
| Tests | Vitest, fast-check, Testcontainers, Playwright |
| Hosting | Railway (~US$ 5/month) + Cloudflare |
| Observability | OpenTelemetry, Grafana Cloud Free, Sentry Developer |
| Editor | VS Code (installed from Microsoft's .deb on Ubuntu) |
