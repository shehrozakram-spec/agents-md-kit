# Auth.js v5: `auth()` returns null after sign-in with JWT sessions

If you see this in your logs, and signing in just doesn't stick, this page is for you:

```text
JWTSessionError: Cannot read properties of undefined (reading 'id')
```

**Quick fix:** with `session: { strategy: "jwt" }`, use `token.sub` in your session callback, not `user.id`.

```ts
// Broken with JWT sessions
session({ session, user }) {
  session.user.id = user.id;
  return session;
}

// Works
session({ session, token }) {
  if (session.user && token.sub) session.user.id = token.sub;
  return session;
}
```

## Why it happens

Auth.js passes the session callback different arguments depending on the session strategy:

| `session.strategy` | What you get | User id |
|---|---|---|
| `"database"` | `user` | `user.id` |
| `"jwt"` | `token` | `token.sub` |

With JWT sessions `user` is `undefined`, so `user.id` throws. Auth.js catches the error, logs it and returns an empty session. Your
page sees a signed-out visitor.

It's easy to hit when you add a database adapter, because "I have a database" sounds like "I have database sessions". The adapter
stores users and accounts either way. The `strategy` setting decides which arguments you get.

## Why TypeScript doesn't catch it

In `@auth/core` 0.41 the callback's parameter type joins both cases with `&`:

```ts
session?: (params: ({
  session: { user: AdapterUser } & AdapterSession;
  /** Available when strategy is "database" */
  user: AdapterUser;
} & {
  session: Session;
  /** Available when strategy is "jwt" */
  token: JWT;
}) & { newSession: any; trigger?: "update" }) => ...
```

As far as the compiler knows, you always get both. Strict mode is happy and `next build` is green.

## A test that catches it

No browser or database needed. Make a session cookie and ask the running app who you are:

```js
// check-session.mjs: run with the same AUTH_SECRET as your app
import { encode } from "@auth/core/jwt";

const salt = "authjs.session-token"; // on HTTPS: "__Secure-authjs.session-token"
const token = await encode({
  token: { sub: "user_123", email: "a@example.com" },
  secret: process.env.AUTH_SECRET,
  salt,
});

const res = await fetch("http://localhost:3000/api/auth/session", {
  headers: { cookie: `${salt}=${token}` },
});
console.log(await res.json());
```

The broken version prints `null`. The fixed one prints a user with the id `user_123`.

Checked with `next-auth` 5.0.0-beta.32 and `@auth/core` 0.41.3, December 2026.

## How we found it

An AI coding agent wrote the broken version for our [Next.js starter](https://idirftyou.gumroad.com/l/agent-ready-saas-starter). Its
definition of done was "type check and build pass", and both did. That's why the [template in this repository](../template/AGENTS.md)
asks agents to use the feature like a person would before calling it finished.
