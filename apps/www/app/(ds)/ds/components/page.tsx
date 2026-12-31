import { Button } from "@isbatak/react-ui/button"
import Link from "next/link"
import { styled } from "styled-system/jsx"

import { componentItems } from "../../../../components/catalog/catalog-items"
import { ComponentCatalog } from "../../../../components/catalog/component-catalog"
import { pageMetadata } from "../../../../components/docs/page-metadata"
import { getSection } from "../../../../components/docs/site-pages"
import { Eyebrow, Section } from "../../../../components/home/section"
import { LayoutContainer } from "../../../../components/layout/layout-container"
import { Icon } from "../../../../components/ui/icon"

export const metadata = pageMetadata(getSection("/ds/components"))

export default function DesignSystemComponentsPage() {
  return (
    <LayoutContainer size="wide">
      <Section>
        <styled.div pt={{ base: "10", md: "20" }} pb={{ base: "8", md: "10" }} maxW="2xl">
          <Eyebrow>Design system</Eyebrow>
          <styled.h1
            mt="4"
            textStyle={{ base: "4xl", md: "5xl" }}
            fontWeight="medium"
            lineHeight="1.05"
            letterSpacing="tighter"
            textWrap="balance"
          >
            Zag, styled with Panda.
          </styled.h1>
          <styled.p mt="5" maxW="lg" color="fg.muted" lineHeight="1.7" textWrap="pretty">
            Accessible components built on Zag and wired to the recipes in @isbatak/panda-ds, for React, Vue, Solid and
            Svelte.
          </styled.p>
          <Button asChild variant="outline" size="sm" mt="6">
            <Link href="/ds/installation">
              Installation
              <Icon name="arrow-right" />
            </Link>
          </Button>
        </styled.div>

        <ComponentCatalog items={componentItems()} label="components" />
      </Section>
    </LayoutContainer>
  )
}
