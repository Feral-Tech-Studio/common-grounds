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

Common Grounds will have a front end, a backend and a pricing engine that runs
in both ([ADR-010](Planned.md#adr-010--pricing-engine-as-an-isolated-package)).
It also needs repository tooling: the `adr:check` script from
[ADR-002](2026-12-21-002-check-adrs-in-ci.md) right away, and later the
`domain:check` and `domain:render` scripts from
[ADR-003](2026-12-21-003-domain-rules-as-living-docs-with-shared-tested-examples.md).
They need a YAML parser and therefore a package setup.

Users can own a shared order, take part in one, be invited to one or be
roasters. Besides the web, a mobile app and roaster integrations are possible
later. Public pages, such as a roaster's catalog, may later need to be found
by search engines.

There is one developer, the project is small and it doubles as a portfolio
with real users.
The layout should keep the pricing engine free of I/O and shareable without
publishing it, and should cost little to run.

The rest of the stack (framework, ORM, authentication, front end, tests) is
decided in its own ADRs, ADR-010 to ADR-016.

## Decision

### Application shape

- The application is a **web client** (`apps/web`) and an **HTTP API**
  (`apps/api`). The API is the only way to read and change data, for the web
  client and for any later client, such as a mobile app or roaster
  integrations.
- The web client starts as an installable single-page PWA, without server
  rendering. Rendering some routes on the server or at build time, such as a
  public catalog, can be switched on later:
  - the front end framework (ADR-014) must support it per route;
  - the code is written with it in mind: pages load their data per route
    through the API and use browser-only APIs only where they run in the
    browser.

### Language and runtime

- **TypeScript** everywhere, with `strict` on, and ES modules only
  (`"type": "module"`).
- **Node.js 26**, the Active LTS line. Major upgrades follow the LTS lines.
- **mise** installs Node and pnpm on the developer machine and in CI. The
  Node version is pinned in `mise.toml`.
- Repository scripts are TypeScript files run by Node directly, without a build
  step. Code therefore uses only syntax Node can strip
  (`erasableSyntaxOnly`): no `enum` or `namespace`.

### Repository and package manager

- One Git repository with **pnpm workspaces**. The pnpm version is pinned only
  in the `packageManager` field of the root `package.json`, which mise and the
  hosting build both read, so there is one source for each version. The
  lockfile is committed, and CI installs with `--frozen-lockfile`.
- Layout:

  ```
  apps/web            front end
  apps/api            backend
  packages/pricing    pricing engine, pure TypeScript, no I/O
  scripts/            repository tooling (adr:check, domain:check, domain:render)
  docs/
  ```

- Packages are named `@common-grounds/<name>` and depend on each other with
  `workspace:*`. Internal packages are used as TypeScript source, not built
  first.
- A package is created when the first code needs it. M1 adds only the root
  `package.json` and `scripts/`.
- `packages/pricing` holds only the pricing engine. Where the API schemas shared
  by `web` and `api` live is decided in ADR-012.
- No Turborepo or Nx for now. One may be added later if builds or CI get slow.
- Packages may depend only on the packages meant for them: `pricing` depends on
  no other package, and `web` never imports `api` code. A lint rule checks this
  once the linter exists (ADR-015).

## Alternatives considered

- **One full-stack app** (for example Next.js), with pages and server code
  together. Fewer pieces at first, but a mobile app or roaster integrations
  would still need an API, and the main paths would use internal server
  functions instead of one documented contract.
- **Server rendering from the start.** Not needed while no public page has to
  be found by search engines; it would make the web client a server to run
  from day one.
- **Separate repositories** for front end, backend and pricing. Clear
  boundaries, but sharing the pricing engine would mean publishing it, and one
  change would span several pull requests.
- **A single package with folders.** The simplest setup, but every app installs
  every dependency, and nothing stops the front end or the pricing engine from
  importing backend code. Moving to workspaces later is possible but touches
  every import path.
- **npm workspaces.** Nothing extra to install, but slower, and its flat
  `node_modules` lets code import packages it does not declare.
- **Yarn v4.** Mature workspaces, but Plug'n'Play adds a learning curve and its
  `node_modules` mode gives no clear gain over pnpm.
- **Bun** as package manager and runtime. Very fast and runs TypeScript, but a
  less conservative choice for production, and some Node libraries behave
  differently on it.
- **Pinning pnpm in both `mise.toml` and `packageManager`.** Works, but the
  two copies can drift without an error: pnpm switches itself to the
  `packageManager` version locally, while Railway's builder prefers the one in
  `mise.toml`.
- **Installing Node and pnpm without mise:** `.node-version` with fnm or nvm
  for Node, and pnpm's own installer or Corepack for pnpm. Works, but it is two
  tools instead of one, and Corepack is no longer bundled with Node.
- **Turborepo or Nx from the start.** Caching and task graphs pay off on large
  repositories; with three packages they are extra configuration for no
  measurable gain.
- **Building internal packages before use.** Matches how published packages
  work, but adds a build step and watch mode for code that is never published.

## Consequences

- One pull request can change the pricing engine, the backend and the front end
  together, with shared types and no publishing.
- pnpm's strict `node_modules` stops undeclared imports, and its settings for
  blocking install scripts and delaying very new releases reduce supply-chain
  risk.
- Node and pnpm must be installed at the pinned versions; mise is the one tool
  to install first. Node 25 and later no longer bundle Corepack, so pnpm would
  not be available out of the box anyway.
- Changing several packages in one pull request is easy, so packages can grow
  tangled. The dependency rule above, checked by lint, keeps the boundaries.
- Two deployable apps share one repository. Each deploy must watch only its
  own folders and the packages it uses, or every push redeploys both, and
  Docker images need the workspace to install; `pnpm deploy` produces a
  trimmed folder per app. The details belong to hosting (ADR-008) and CI/CD
  (ADR-017).
- Every client follows the same rules, because the API is the only way to the
  data.
- Switching on server rendering later turns the web client into a running
  service instead of static files, which hosting (ADR-008) must allow for.
- Running TypeScript directly in Node rules out `enum` and similar syntax.
- Without a task runner, scripts run in every package each time; acceptable
  while the repository is small.
