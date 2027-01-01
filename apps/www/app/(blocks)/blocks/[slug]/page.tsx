import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Suspense } from "react"

import { blocks } from "#site/content"
import { getBlock } from "../../../../components/blocks/block-meta"
import { BlockPage, BlockPageSkeleton } from "../../../../components/blocks/block-page"
import { pageMetadata } from "../../../../components/docs/page-metadata"

interface BlockRouteProps {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return blocks.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: BlockRouteProps): Promise<Metadata> {
  const block = getBlock((await params).slug)
  if (!block) return {}
  return pageMetadata({
    path: block.permalink,
    title: `${block.title} block`,
    description: block.metaDescription ?? block.description,
  })
}

async function BlockDetails({ params }: BlockRouteProps) {
  const block = getBlock((await params).slug)
  if (!block) notFound()
  return <BlockPage block={block} />
}

export default function BlockRoute({ params }: BlockRouteProps) {
  return (
    <Suspense fallback={<BlockPageSkeleton />}>
      <BlockDetails params={params} />
    </Suspense>
  )
}
