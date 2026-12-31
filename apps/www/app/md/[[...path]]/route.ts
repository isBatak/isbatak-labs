import { getMarkdown, markdownPaths, notFoundMarkdown } from "../../../components/docs/markdown"
import { SITE_URL } from "../../../components/docs/site-url"
import { dsPermalink } from "../../../components/ds/ds-framework"

const headers = { "Content-Type": "text/markdown; charset=utf-8", Vary: "Accept" }

export function generateStaticParams() {
  return [{ path: ["index"] }, ...markdownPaths().map((path) => ({ path: path.split("/").filter(Boolean) }))]
}

export async function GET(_request: Request, { params }: RouteContext<"/md/[[...path]]">) {
  const segments = (await params).path ?? []
  const path = segments.join("/") === "index" ? "/" : `/${segments.join("/")}`
  const markdown = await getMarkdown(path)
  if (!markdown) return new Response(notFoundMarkdown(), { status: 404, headers })

  return new Response(markdown, {
    headers: { ...headers, Link: `<${SITE_URL}${dsPermalink(path)}>; rel="canonical"` },
  })
}
