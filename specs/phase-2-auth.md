# Phase 2 — auth

Same idea as BitSpot. Signup stores a bcrypt hash. Signin checks the password and returns a JWT.

## Routes

- `POST /signup` body `{ username, password }`
- `POST /signin` body `{ username, password }` returns `{ token }`

Username is 3 to 20 characters. Password is 6 to 72 characters.

Authenticated routes read `Authorization: Bearer <token>`. The middleware puts `userId` and `username` on the request.

## Done when

- A new username can sign up, then sign in and get a token
- The same username cannot sign up twice
- A wrong password is rejected
- A missing token is rejected with 401
