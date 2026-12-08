# Phase 5 — stats and dashboard

Read the rows from phase 4. Do not change how redirects work.

## `GET /stats`

For the logged-in user:

- `totalLinks`
- `totalClicks`
- `clicksToday`
- `clicksByDay` for the last 7 days, including days with zero
- `topLinks` up to 5, highest click count first

`GET /links` also returns each link's click count and last click time.

`GET /links/:id` includes every click on that link: time, ip, referrer, and user agent.

## Page

`GET /` serves `public/index.html`.

Logged out: signup and signin forms. The token stays in `localStorage`.

Logged in: a form to create a link, the three totals, the 7 day counts, and a table of links. Copy, Show activity, and Delete sit on the row. Show activity lists every click for that short url.

## Done when

- After a few redirects, the totals and the table match the `Click` rows
- The page can create a link, copy the short url, open it, and delete it
