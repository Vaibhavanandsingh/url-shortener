# URL shortener

Akto take-home, option 1: a shortener and a dashboard that shows stats for the links.

The brief is short, so these are the assumptions:

- A person signs up and signs in. The dashboard shows only their links. Without an account there is no "whose stats" to show.
- A short link is 7 random letters and numbers, unless they pass their own code.
- Only `http` and `https` URLs are accepted.
- Opening a short link saves a click (time, referrer, user agent, ip) and then redirects.
- The dashboard shows how many links they have, how many clicks, clicks for the last 7 days, and the recent clicks on one link.

Stack, same shape as BitSpot: Bun, Express, TypeScript, Zod, JWT, Postgres through Prisma. Local database name is `urlshortener` on port 5432, user `postgres`.

Folders follow BitSpot:

- `src/routes` receives the request
- `src/controllers` checks the body and sends the response
- `src/models` talks to Postgres
- `src/schemas` is Zod
- `public` is the dashboard page

## Phases

1. App skeleton and the three tables.
2. Signup and signin.
3. Create a short link and open it.
4. Save a click when a short link is opened.
5. Stats API and the dashboard page.

Each phase has its own note in this folder. Later phases sit on the earlier ones. Nothing in phase 5 changes the redirect behaviour from phase 4, it only reads the rows.
