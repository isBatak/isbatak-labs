import { betterAuth } from "better-auth"

import { SITE_URL } from "../docs/site-url"
import { authOptions } from "./auth-options"

const createAuth = () => betterAuth(authOptions(SITE_URL))

let auth: ReturnType<typeof createAuth> | undefined

export const getAuth = () => (auth ??= createAuth())
