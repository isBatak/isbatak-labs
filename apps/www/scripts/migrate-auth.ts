import { getMigrations } from "better-auth/db/migration"

import { authOptions } from "../components/auth/auth-options.ts"

const options = authOptions("http://localhost:3000")
const { toBeCreated, toBeAdded, runMigrations } = await getMigrations(options)

if (toBeCreated.length + toBeAdded.length === 0) {
  console.log("The login tables are up to date")
} else {
  await runMigrations()
  console.log(`Updated tables: ${[...toBeCreated, ...toBeAdded].map(({ table }) => table).join(", ")}`)
}

await options.database.end()
