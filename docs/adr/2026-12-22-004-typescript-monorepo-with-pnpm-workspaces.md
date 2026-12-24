---
id: ADR-004
title: TypeScript monorepo with pnpm workspaces
status: accepted
date: 2026-12-22
supersedes: []
superseded_by: null
tags: [platform]
---

# ADR-004 — TypeScript monorepo with pnpm workspaces

## Context

Common Grounds needs a front end, a backend and a pricing engine shared by both,
plus the repository scripts of [ADR-002](2026-12-21-002-check-adrs-in-ci.md) and
[ADR-003](2026-12-21-003-domain-rules-as-living-docs-with-shared-tested-examples.md),
which need a YAML parser.

One developer, a small project, a portfolio with real users: the setup must be
cheap to maintain and keep the pricing engine free of I/O and unpublished.

## Decision

### Layout

```
apps/web            front end
apps/api            backend
packages/pricing    pricing engine, pure TypeScript, no I/O
scripts/            repository scripts
docs/
```

### Language and runtime

- **TypeScript**, `strict`, ES modules only.
- **Node.js 26**, the Active LTS line; upgrades follow LTS lines.
- **mise** installs Node and pnpm, locally and in CI; Node pinned in
  `mise.toml`.
- All code uses only erasable syntax (`erasableSyntaxOnly`), so Node runs it
  without a build step: no `enum` or `namespace`.

### Repository

- One repository, **pnpm workspaces**. pnpm pinned only in `packageManager`,
  read by mise. Lockfile committed; CI installs with `--frozen-lockfile`.
- Packages named `@common-grounds/<name>`, linked with `workspace:*`, used as
  TypeScript source, not built.
- A package is created with its first code.
- `pricing` depends on no other package; `web` never imports `api`. A lint rule
  enforces this once a linter exists.
- No Turborepo or Nx until builds or CI get slow.

## Alternatives considered

- **Separate repositories.** Pricing must be published; changes span pull
  requests.
- **One package with folders.** No boundaries; every app installs everything.
- **npm workspaces.** Slower; allows undeclared imports.
- **Yarn v4.** Plug'n'Play learning curve, no gain over pnpm.
- **Bun.** Less proven in production; some Node libraries differ.
- **pnpm pinned in `mise.toml` too.** Two copies can drift.
- **No mise** (fnm or nvm, plus Corepack or pnpm's installer). Two tools;
  Corepack no longer bundled with Node.
- **Turborepo or Nx now.** Configuration without gain at this size.
- **Built internal packages.** A build step for unpublished code.

## Consequences

- One pull request changes pricing, backend and front end together.
- pnpm blocks undeclared imports, and can block install scripts and delay new
  releases against supply-chain attacks.
- mise must be installed first.
- Packages can tangle; the dependency rule and lint guard them.
- Each app deploys only on changes to its folders or the packages it uses;
  images install from the workspace, trimmed with `pnpm deploy`.
- Without a task runner, scripts run in every package.
