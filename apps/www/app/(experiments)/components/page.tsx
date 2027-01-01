import { styled } from "styled-system/jsx"

import { prototypeItems } from "../../../components/catalog/catalog-items"
import { ComponentCatalog } from "../../../components/catalog/component-catalog"
import { pageMetadata } from "../../../components/docs/page-metadata"
import { getSection } from "../../../components/docs/site-pages"
import { Eyebrow, Section } from "../../../components/home/section"
import { LayoutContainer } from "../../../components/layout/layout-container"

export const metadata = pageMetadata(getSection("/components"))

export default function ComponentsPage() {
  return (
    <LayoutContainer size="wide">
      <Section>
        <styled.div pt={{ base: "10", md: "20" }} pb={{ base: "8", md: "10" }} maxW="2xl">
          <Eyebrow>Experiments</Eyebrow>
          <styled.h1
            mt="4"
            textStyle={{ base: "4xl", md: "5xl" }}
            fontWeight="medium"
            lineHeight="1.05"
            letterSpacing="tighter"
            textWrap="balance"
          >
            Prototypes on their way to Zag.js.
          </styled.h1>
          <styled.p mt="5" maxW="lg" color="fg.muted" lineHeight="1.7" textWrap="pretty">
            Prototypes are headless components that Zag.js doesn't ship yet. Each one is a framework-agnostic state
            machine proposed upstream, and you can use it today with copy-paste code for React, Vue, Svelte, Solid,
            Preact, Lit and vanilla JS.
          </styled.p>
        </styled.div>

        <ComponentCatalog items={prototypeItems()} label="prototypes" />
      </Section>
    </LayoutContainer>
  )
}
