import { icons } from "#site/content"
import { notFound } from "next/navigation"

import { pageMetadata } from "../../../../components/docs/page-metadata"
import { getSection } from "../../../../components/docs/site-pages"
import { IconDocPage } from "../../../../components/ds/icon-doc-page"

const overview = icons.find((doc) => doc.slug === "overview")

export const metadata = pageMetadata(getSection("/ds/icons"))

export default function IconsOverviewRoute() {
  if (!overview) notFound()

  return <IconDocPage doc={overview} />
}
