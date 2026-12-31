import { tools } from "#site/content"
import type { Metadata } from "next"
import { Suspense } from "react"

import { pageMetadata } from "../../../../components/docs/page-metadata"
import { ToolPageSkeleton } from "../../../../components/tools/tool-page"
import { getTool, ToolDetails } from "./tool-details"

interface ToolRouteProps {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return tools.filter((tool) => !tool.external).map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: ToolRouteProps): Promise<Metadata> {
  const tool = getTool((await params).slug)
  if (!tool) return {}
  return pageMetadata({
    path: tool.permalink,
    title: tool.title,
    description: tool.metaDescription ?? tool.description,
  })
}

export default function ToolRoute({ params }: ToolRouteProps) {
  return (
    <Suspense fallback={<ToolPageSkeleton />}>
      <ToolDetails params={params} />
    </Suspense>
  )
}
