# Phase 4 — click tracking

Phase 3 redirects. This phase writes a `Click` row before the redirect.

Saved fields:

- `linkId`
- `clickedAt` (database default)
- `referrer` from the Referer header, cut at 500 characters
- `userAgent`, cut at 500 characters
- `ip` from the request

If the insert fails, the redirect still happens. A missing short code does not write a click.

## Done when

- Opening a short link adds one `Click` row
- Opening an unknown code adds nothing
- Deleting a link removes its clicks
