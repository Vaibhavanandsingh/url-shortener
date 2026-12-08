# Phase 3 — short links

A logged-in user creates a link. Anyone can open the short code.

## Routes

- `POST /links` body `{ url, title?, code? }`
- `GET /links` lists the user's links
- `GET /links/:id` one of the user's links
- `DELETE /links/:id` deletes it (clicks go with it)
- `GET /:code` redirects to the original url

`code`, when sent, is 3 to 16 characters, letters, numbers, `_` and `-`. `signup`, `signin`, `links`, `stats`, and `health` are reserved.

If `code` is left out, the server picks 7 random characters and tries again if that code is already used.

## Done when

- Creating a link returns a code
- `GET /that-code` responds with a redirect to the original url
- An unknown code is a 404
- A user cannot delete someone else's link
