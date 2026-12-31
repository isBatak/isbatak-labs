import { guides } from "#site/content"
import { Button } from "@isbatak/react-ui/button"
import Link from "next/link"
import { notFound } from "next/navigation"
import type { ReactNode } from "react"
import { styled } from "styled-system/jsx"

import { CodeBlock } from "../../../../components/code/code-block"
import { pageMetadata } from "../../../../components/docs/page-metadata"
import { Eyebrow, Section } from "../../../../components/home/section"
import { LayoutContainer } from "../../../../components/layout/layout-container"
import { MDXContent, type MDXComponents } from "../../../../components/mdx-content"
import { readCode } from "../../../../components/tools/code-files"
import { PackageInstall } from "../../../../components/tools/package-install"
import { Icon } from "../../../../components/ui/icon"
import { Prose } from "../../../../components/ui/prose"

const guide = guides.find((doc) => doc.slug === "installation")

export const metadata = guide
  ? pageMetadata({ path: guide.permalink, title: guide.metaTitle, description: guide.metaDescription })
  : {}

function CodeFile({ name, children }: { name: string; children: ReactNode }) {
  return <CodeBlock {...readCode(children)} title={name} />
}

const mdxComponents: MDXComponents = { CodeFile, PackageInstall }

export default function InstallationPage() {
  if (!guide) notFound()

  return (
    <LayoutContainer size="wide">
      <Section>
        <styled.div maxW="3xl" mx="auto" pt={{ base: "10", md: "20" }} pb="24">
          <Eyebrow>Design system</Eyebrow>
          <styled.h1
            mt="4"
            textStyle={{ base: "4xl", md: "5xl" }}
            fontWeight="medium"
            lineHeight="1.05"
            letterSpacing="tighter"
            textWrap="balance"
          >
            {guide.title}
          </styled.h1>
          <styled.p mt="5" maxW="lg" color="fg.muted" lineHeight="1.7" textWrap="pretty">
            {guide.description}
          </styled.p>

          <Prose>
            <MDXContent code={guide.code} components={mdxComponents} />
          </Prose>

          <Button asChild size="sm" mt="10">
            <Link href="/ds/components">
              Browse components
              <Icon name="arrow-right" />
            </Link>
          </Button>
        </styled.div>
      </Section>
    </LayoutContainer>
  )
}
