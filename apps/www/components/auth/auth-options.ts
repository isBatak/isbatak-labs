import type { BetterAuthOptions } from "better-auth"
import { Pool } from "pg"

const env = (name: string) => {
  const value = process.env[name]
  if (!value) throw new Error(`Google login needs the ${name} environment variable, see docs/google-login.md`)
  return value
}

const withoutTokens = async <T extends object>(account: T) => ({
  data: { ...account, accessToken: null, refreshToken: null, idToken: null },
})

export const authOptions = (baseURL: string) =>
  ({
    baseURL,
    secret: env("BETTER_AUTH_SECRET"),
    database: new Pool({ connectionString: env("DATABASE_URL"), max: 3 }),
    socialProviders: {
      google: {
        clientId: env("GOOGLE_CLIENT_ID"),
        clientSecret: env("GOOGLE_CLIENT_SECRET"),
        prompt: "select_account",
      },
    },
    session: {
      freshAge: 0,
      cookieCache: { enabled: true, maxAge: 5 * 60 },
    },
    user: { deleteUser: { enabled: true } },
    databaseHooks: {
      user: {
        create: { before: async (user) => ({ data: { ...user, image: null } }) },
      },
      account: {
        create: { before: withoutTokens },
        update: { before: withoutTokens },
      },
      session: {
        create: { before: async (session) => ({ data: { ...session, ipAddress: null, userAgent: null } }) },
      },
    },
    telemetry: { enabled: false },
  }) satisfies BetterAuthOptions
