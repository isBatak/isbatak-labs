import { styles } from "#site/content"
import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { pageMetadata } from "../../../../../components/docs/page-metadata"
import { StylePage } from "../../../../../components/ds/style-page"

interface StyleRouteProps {
  params: Promise<{ slug: string }>
}

function getStyle(slug: string) {
  return styles.find((style) => style.slug === slug)
}

export const instant = false

export function generateStaticParams() {
  return styles.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: StyleRouteProps): Promise<Metadata> {
  const style = getStyle((await params).slug)
  if (!style) return {}
  return pageMetadata({ path: style.permalink, title: style.title, description: style.description })
}

export default async function StyleRoute({ params }: StyleRouteProps) {
  const style = getStyle((await params).slug)
  if (!style) notFound()

  return <StylePage style={style} />
}
