import type { MetadataRoute } from "next"

import { sitePages } from "../components/docs/site-pages"
import { SITE_URL } from "../components/docs/site-url"

export default function sitemap(): MetadataRoute.Sitemap {
  return sitePages.map(({ path, updated }) => ({
    url: `${SITE_URL}${path}`,
    ...(updated && { lastModified: updated }),
  }))
}
