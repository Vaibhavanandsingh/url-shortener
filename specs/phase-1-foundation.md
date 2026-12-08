# Phase 1 — foundation

Get a server that boots and a database that has the tables.

## Tables

- `User` — username, password hash
- `Link` — code, original url, optional title, owner
- `Click` — one row each time a short link is opened

`Click.linkId` cascades when a link is deleted.

## Done when

- `bun index.ts` listens on port 3000
- `GET /health` returns `{ success: true }`
- Postgres database `urlshortener` has `User`, `Link`, and `Click`
