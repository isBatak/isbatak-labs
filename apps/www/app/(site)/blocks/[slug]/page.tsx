import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Suspense } from "react"

import { blocks } from "#site/content"
import { getBlock } from "../../../../components/blocks/block-meta"
import { BlockPage, BlockPageSkeleton } from "../../../../components/blocks/block-page"
import { SITE_URL } from "../../../../components/docs/site-url"

interface BlockRouteProps {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return blocks.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: BlockRouteProps): Promise<Metadata> {
  const block = getBlock((await params).slug)
  if (!block) return {}
  const description = block.metaDescription ?? block.description
  return {
    title: `${block.title} block`,
    description,
    alternates: { canonical: `${SITE_URL}${block.permalink}` },
    openGraph: { type: "website", url: `${SITE_URL}${block.permalink}`, title: block.title, description },
  }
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
