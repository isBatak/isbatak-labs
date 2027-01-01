import { getAuth } from "../../../../components/auth/auth"
import { lockedFiles } from "../../../../components/auth/locked-files"
import { loginEnabled } from "../../../../components/auth/login-enabled"

const headers = { "Cache-Control": "private, no-store" }

export async function GET(request: Request, { params }: { params: Promise<{ source: string[] }> }) {
  if (!loginEnabled) return new Response(null, { status: 404 })

  const session = await getAuth().api.getSession({ headers: request.headers })
  if (!session) return Response.json({ error: "Log in to see this code" }, { status: 401, headers })

  const files = await lockedFiles((await params).source)
  if (!files) return Response.json({ error: "No such code" }, { status: 404, headers })
  return Response.json(files, { headers })
}
