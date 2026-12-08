# URL shortener

Take-home for the Akto internship. A short link points at a long one, and a small dashboard shows how often each link is opened.

This follows the same layout as [BitSpot](https://github.com/Vaibhavanandsingh/BitSpot): Express routes, controllers, models, Zod checks, JWT, and Postgres.

## Assumptions

The brief only says "URL shortener" and "a dashboard with the related stats", so:

- Signup and signin exist so the dashboard can show one person's links.
- A code is 7 random characters, or a custom code if you send one.
- Only `http` and `https` URLs are stored.
- Each open of a short link stores the time, referrer, user agent, and ip, then redirects.
- The dashboard shows link count, click count, clicks today, the last 7 days, and the latest clicks on a link.

## Phases

The notes in `specs/` are the build order. Each phase is usable on its own before the next one is added.

1. Server, Postgres, `User` / `Link` / `Click`
2. Signup and signin
3. Create a short link and redirect
4. Save a click on redirect
5. Stats API and the dashboard page

## Run

Postgres is running locally on port **5432**, user `postgres`. The password lives in `.env`. Create the database once if it is not there:

```sql
CREATE DATABASE urlshortener;
```

```bash
cp .env.example .env
bun install
bun run contract:emit
bunx prisma migration plan --name init
bun run db:migrate
bun run dev
```

Open http://localhost:3000

The same port also accepts https. Chat apps such as WhatsApp turn `http://localhost:3000/abc` into `https://localhost:3000/abc`. The first time Brave opens the https link it may ask you to trust the local certificate.

## API

| Method | Path | Auth | What it does |
| --- | --- | --- | --- |
| POST | `/signup` | no | Create an account and return a token |
| POST | `/signin` | no | Check the password and return a token |
| POST | `/links` | yes | `{ url, title?, code? }` creates a short link |
| GET | `/links` | yes | List your links with click counts |
| GET | `/links/:id` | yes | One link and every click (time, ip, referrer, user agent) |
| DELETE | `/links/:id` | yes | Delete a link and its clicks |
| GET | `/stats` | yes | Totals and the last 7 days |
| GET | `/:code` | no | Record a click and redirect |

Send `Authorization: Bearer <token>` on the authenticated routes.
