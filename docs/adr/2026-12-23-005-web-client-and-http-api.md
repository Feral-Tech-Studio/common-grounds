---
id: ADR-005
title: Web client and HTTP API
status: accepted
date: 2026-12-23
supersedes: []
superseded_by: null
tags: [platform]
---

# ADR-005 — Web client and HTTP API

## Context

Common Grounds needs a front end and a backend
([ADR-004](2026-12-22-004-typescript-monorepo-with-pnpm-workspaces.md)). A
mobile app, roaster integrations and public pages found by search engines may
come later.

## Decision

- A **web client** (`apps/web`) and an **HTTP API** (`apps/api`). The API is
  the only way to the data, for every client.
- The web client starts as an installable single-page PWA.

Server or build-time rendering can be switched on per route later, so the front
end framework must allow it. Pages load their data per route through the API,
and browser-only features run only in the browser.

## Alternatives considered

- **One full-stack app**, such as Next.js. Other clients would still need an
  API.
- **Server rendering from the start.** A server to run before any page needs
  it.

## Consequences

- Every client gets the same validation and permission checks, in the API.
- Server rendering would turn the web client from static files into a service.
