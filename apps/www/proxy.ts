import { type NextRequest, NextResponse } from "next/server"

import { defaultDsFramework, dsComponentPath, isDsFramework } from "./components/ds/ds-framework"
import {
  API_KEY,
  defaultVariant,
  FRAMEWORK_KEY,
  isApi,
  isFramework,
  isStyling,
  STYLING_KEY,
  variantPath,
} from "./components/docs/variant"

export function proxy(request: NextRequest) {
  const framework = request.cookies.get(FRAMEWORK_KEY)?.value
  const styling = request.cookies.get(STYLING_KEY)?.value
  const api = request.cookies.get(API_KEY)?.value
  const url = request.nextUrl.clone()
  const dsSlug = url.pathname.match(/^\/ds\/components\/([^/.]+)$/)?.[1]
  if (dsSlug) {
    url.pathname = dsComponentPath(isDsFramework(framework) ? framework : defaultDsFramework, dsSlug)
    return NextResponse.rewrite(url)
  }
  url.pathname = variantPath(url.pathname, {
    framework: isFramework(framework) ? framework : defaultVariant.framework,
    styling: isStyling(styling) ? styling : defaultVariant.styling,
    api: isApi(api) ? api : defaultVariant.api,
  })
  return NextResponse.rewrite(url)
}

export const config = {
  matcher: [
    {
      source: "/ds/components/:slug((?!react$|vue$|svelte$|solid$)[^/.]+)",
      missing: [{ type: "header", key: "accept", value: "(.*)text/markdown(.*)" }],
    },
    {
      source: "/components/prototypes/:slug([^/.]+)",
      missing: [{ type: "header", key: "accept", value: "(.*)text/markdown(.*)" }],
    },
  ],
}
