import { getAuth } from "../../../../components/auth/auth"
import { loginEnabled } from "../../../../components/auth/login-enabled"

function handler(request: Request) {
  if (!loginEnabled) return new Response(null, { status: 404 })
  return getAuth().handler(request)
}

export { handler as GET, handler as POST }
