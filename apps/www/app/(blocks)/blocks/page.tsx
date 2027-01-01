import { styled } from "styled-system/jsx"

import { sortedBlocks } from "../../../components/blocks/block-meta"
import { CardGrid, ComponentCard } from "../../../components/catalog/component-card"
import { pageMetadata } from "../../../components/docs/page-metadata"
import { getSection } from "../../../components/docs/site-pages"
import { Eyebrow, Section } from "../../../components/home/section"
import { LayoutContainer } from "../../../components/layout/layout-container"

export const metadata = pageMetadata(getSection("/blocks"))

export default function BlocksPage() {
  return (
    <LayoutContainer size="wide">
      <Section>
        <styled.div pt={{ base: "10", md: "20" }} pb={{ base: "8", md: "10" }} maxW="2xl">
          <Eyebrow>Blocks</Eyebrow>
          <styled.h1
            mt="4"
            textStyle={{ base: "4xl", md: "5xl" }}
            fontWeight="medium"
            lineHeight="1.05"
            letterSpacing="tighter"
            textWrap="balance"
          >
            Compositions to copy and make your own.
          </styled.h1>
          <styled.p mt="5" maxW="lg" color="fg.muted" lineHeight="1.7" textWrap="pretty">
            Bigger pieces assembled from the design system components. Copy the prompt into your coding agent, or add
            one with the shadcn CLI, and the source lands in your project where you can change anything. They are React
            only for now.
          </styled.p>
        </styled.div>

        <styled.div containerType="inline-size">
          <CardGrid>
            {sortedBlocks().map((block) => (
              <ComponentCard
                key={block.slug}
                slug={block.slug}
                href={block.permalink}
                title={block.title}
                description={block.description}
                category={block.category}
                prototype={false}
                action="View block"
              />
            ))}
          </CardGrid>
        </styled.div>
      </Section>
    </LayoutContainer>
  )
}
