# Google login

Logging in with Google unlocks the code in the design system demos, the blocks and the experiments on
`labs.isbatak.dev`. Previews, Markdown pages, `llms.txt`, install commands and the shadcn registry stay open.

- `NEXT_PUBLIC_LOGIN=on` turns it on at build time. Without it, the pages contain the code as before and there is no
  login button.
- With it on, pages are still static but don't contain the locked code. `/api/code/<source>` returns it to visitors with
  a session. `apps/www/components/auth/locked-source.ts` builds the sources and `locked-files.ts` resolves them.
- [Better Auth](https://better-auth.com) runs the login at `/api/auth` and stores the name, email and session in
  Postgres. `auth-options.ts` drops the profile picture, IP address, browser details and Google tokens before they are
  saved. Update `/privacy` when that changes.

## Environment variables

| Name                   | Value                                                     |
| ---------------------- | --------------------------------------------------------- |
| `NEXT_PUBLIC_LOGIN`    | `on`                                                      |
| `GOOGLE_CLIENT_ID`     | From the OAuth client in Google Cloud                     |
| `GOOGLE_CLIENT_SECRET` | From the same client                                      |
| `BETTER_AUTH_SECRET`   | `openssl rand -base64 32`                                 |
| `DATABASE_URL`         | Postgres connection string. On Vercel, use the pooled one |

`NEXT_PUBLIC_SITE_URL` has to match the address in the browser. It defaults to `http://localhost:3000`, and the deploy
workflow sets it to the production domain.

## Set up

1. In the Google Cloud console, create an OAuth client of type "Web application" with these redirect URIs:
   - `https://labs.isbatak.dev/api/auth/callback/google`
   - `http://localhost:3000/api/auth/callback/google`
2. Publish the OAuth consent screen with the `openid`, `email` and `profile` scopes, and link `/privacy` as the privacy
   policy. Until it's published, only the test users you list can log in.
3. Create a Postgres database, for example Neon from the Vercel Marketplace.
4. Put the variables in `apps/www/.env.local` and create the tables with `pnpm --filter @isbatak/website auth:migrate`.
   Run it again after upgrading Better Auth.
5. Add the same variables to the website project in Vercel for Production, and add `NEXT_PUBLIC_LOGIN` last. The next
   deploy turns the login on.
