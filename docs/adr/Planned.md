# Common Grounds — ADR plan

> **Working notes:** they may be outdated or misleading, and only give the
> broader picture. The written ADRs, domain documents, domain rules and their
> examples are what counts.

Working notes to resume the architecture work later. Last updated: 2026-12-26.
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
| ADR-006 — Permission model based on resource grants | ✅ Written (`accepted`) |
| ADR-007 — Pricing rules as graphs, applied in two passes | ✅ Written (`accepted`) |
| ADR-008 — Money in integer minor units | ✅ Written (`accepted`) |
| ADR-009 — Internationalization and localization | ✅ Written (`accepted`) |
| Other ADRs | ⏳ Planned, listed below |
| Domain document 001 — Pricing | ✅ Written, [001 pricing](../domain/2026-12-23-001-pricing.md) |
| Other domain rules | ⏳ Planned, in [docs/domain/Planned.md](../domain/Planned.md) |

**Next:** the M2 decisions.

## Conventions

ADR conventions (location, naming, front matter, statuses, sections and editing
rules) are defined in
[ADR-001](2026-12-21-001-record-architecture-decisions.md) and not repeated here.

- **ADR:** an architecture decision, recorded in `docs/adr/`.
- **PADR:** a planned ADR, not written yet. `PADR-NNN` becomes `ADR-NNN` when
  written; numbers follow the order to write them and may change until then.

## Milestones

| Milestone | Goal |
|---|---|
| M0 — Process | How decisions and domain rules are recorded |
| M1 — Foundation | Monorepo and package manager, needed by all tooling; application shape |
| M2 — Core decisions | Money, i18n and l10n, permissions, guest identity, invite links, hosting and the snapshot, plus the pricing and split rules |
| M3 — Thin slice | One flow working end to end: a guest joins by link, orders and sees their amount |
| M4 — Rest of the MVP | Everything else in the MVP, each ADR written when its decision comes up |
| M5 — v2 | Pix |
| M6 — v3 | Live updates |

## Full list

Sorted by milestone, then in the order to write them. The notes in [Notes.md](Notes.md) follow
the same order.

| Nº | Title | Areas | Phase | Milestone | State |
|---|---|---|---|---|---|
| ADR-001 | Record architecture decisions | process | MVP | M0 | ✅ Accepted |
| ADR-002 | Check ADRs in CI | process, quality | MVP | M0 | ✅ Accepted |
| ADR-003 | Domain rules as living docs with shared, tested examples | process, quality, domain | MVP | M0 | ✅ Accepted |
| ADR-004 | TypeScript monorepo with pnpm workspaces | platform | MVP | M1 | ✅ Accepted |
| ADR-005 | Web client and HTTP API | platform | MVP | M1 | ✅ Accepted |
| ADR-008 | Money in integer minor units | platform, domain | MVP | M2 | ✅ Accepted |
| ADR-009 | Internationalization and localization | platform, ux | MVP | M2 | ✅ Accepted |
| ADR-006 | Permission model based on resource grants | access, platform | MVP | M2 | ✅ Accepted |
| PADR-010 | Identity of guests who join by link | access, domain | MVP | M2 | |
| PADR-011 | Host on Railway with Postgres instead of Supabase | platform, cost | MVP | M2 | |
| PADR-012 | Invite links with role, expiry and revocation | access | MVP | M2 | |
| PADR-013 | Snapshot the menu and pricing rules when a group order is tied to them | platform, domain | MVP | M2 | |
| ADR-007 | Pricing rules as graphs, applied in two passes | domain, platform | MVP | M2 | ✅ Accepted |
| PADR-014 | Authentication library: Better Auth | access, platform | MVP | M3 | |
| PADR-015 | API style: REST + OpenAPI (or tRPC) | platform | MVP | M3 | |
| PADR-016 | ORM and migrations: Drizzle | platform | MVP | M3 | |
| PADR-017 | Frontend framework | platform, ux | MVP | M3 | |
| PADR-018 | Code style and tooling (linter, formatter, EditorConfig) | quality, process | MVP | M3 | |
| PADR-019 | Testing strategy | quality, access | MVP | M3 | |
| PADR-020 | CI/CD and preview environments | quality, platform | MVP | M3 | |
| PADR-021 | Keeping personal data from roasters (privacy and LGPD) | privacy, access | MVP | M4 | |
| PADR-022 | Postgres instead of Redis (queue, notifications, rate limiting) | platform, cost | MVP | M4 | |
| PADR-023 | Backups and restore testing | quality | MVP | M4 | |
| PADR-024 | Observability: OpenTelemetry, Grafana Cloud and Sentry | quality, platform | MVP | M4 | |
| PADR-025 | AI-assisted development (Claude Code, `CLAUDE.md`) | process | MVP, optional | M4 | |
| PADR-026 | Pix with key and QR code, no bank integration | security, domain | v2 | M5 | |
| PADR-027 | Live updates: polling, then SSE | platform, ux | v3 | M6 | |

## Open questions

1. **Revoking an invite link:** settled on 2026-12-24. Joining gives the person
   their own grant; revoking the link only stops new joins. Removing someone
   is a separate action.
2. **Card codes:** settled on 2026-12-24. Dropped: they only let the v1
   prototype hand over orders without a backend, and v1 data is not imported.
3. **Phase of backups and rate limiting:** settled on 2026-12-24. Both move
   to the MVP (M4), since it already has real group orders and public invite
   links: the backups ADR and the Postgres instead of Redis ADR, which covers
   the rate limiting of login and invite links.

## Stack summary

| Layer | Choice |
|---|---|
| Language | TypeScript, ES modules |
| Runtime | Node.js 26 (Active LTS), installed with mise |
| Monorepo | pnpm 12 workspaces (ADR-004) |
| Frontend | PWA, per-route server rendering possible later (ADR-005): React Router framework mode or TanStack Start |
| Backend | Hono (or Fastify) on Node |
| Database | Postgres on Railway + Drizzle |
| Auth | Better Auth (magic link + Google, guest accounts) |
| Validation | Zod, shared between frontend and backend |
| Tests | Vitest, fast-check, Testcontainers, Playwright |
| Hosting | Railway (~US$ 5/month) + Cloudflare |
| Observability | OpenTelemetry, Grafana Cloud Free, Sentry Developer |
| Editor | VS Code (installed from Microsoft's .deb on Ubuntu) |
