import { llmsText } from "../../components/docs/llms"

export function GET() {
  return new Response(llmsText(), { headers: { "Content-Type": "text/plain; charset=utf-8" } })
}
