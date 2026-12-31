import { components } from "#site/content"
import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { ComponentPage } from "../../../../../../components/ds/component-page"
import { dsFrameworkIds, isDsFramework } from "../../../../../../components/ds/ds-framework"
import { pageMetadata } from "../../../../../../components/docs/page-metadata"

interface ComponentRouteProps {
  params: Promise<{ framework: string; slug: string }>
}

function getComponent(slug: string) {
  return components.find((component) => component.slug === slug)
}

export const instant = false

export function generateStaticParams() {
  return components.flatMap(({ slug }) => dsFrameworkIds.map((framework) => ({ framework, slug })))
}

export async function generateMetadata({ params }: ComponentRouteProps): Promise<Metadata> {
  const component = getComponent((await params).slug)
  if (!component) return {}
  return pageMetadata({ path: component.permalink, title: component.title, description: component.description })
}

export default async function ComponentRoute({ params }: ComponentRouteProps) {
  const { framework, slug } = await params
  const component = getComponent(slug)
  if (!component || !isDsFramework(framework)) notFound()

  return <ComponentPage component={component} framework={framework} />
}
