import { styles } from "#site/content"
import Link from "next/link"
import { styled } from "styled-system/jsx"

import { pageMetadata } from "../../../../components/docs/page-metadata"
import { getSection } from "../../../../components/docs/site-pages"
import { DocsPage } from "../../../../components/layout/docs-page"
import { Eyebrow } from "../../../../components/home/section"
import { Icon } from "../../../../components/ui/icon"

export const metadata = pageMetadata(getSection("/ds/styles"))

const StyleLink = styled(Link, {
  base: {
    display: "flex",
    flexDirection: "column",
    gap: "2",
    p: "5",
    borderWidth: "1px",
    borderRadius: "l3",
    transitionProperty: "background, border-color",
    transitionDuration: "fast",
    focusVisibleRing: "outside",
    _hover: { bg: "bg.subtle", borderColor: "border.emphasized" },
  },
})

export default function StylesPage() {
  const items = styles.toSorted((a, b) => a.order - b.order || a.title.localeCompare(b.title))

  return (
    <DocsPage.Columns>
      <DocsPage.Article>
        <Eyebrow>Design system</Eyebrow>
        <styled.h1 mt="4" textStyle={{ base: "4xl", md: "5xl" }} fontWeight="semibold" letterSpacing="tight">
          Styles
        </styled.h1>
        <styled.p mt="4" maxW="2xl" color="fg.muted" textStyle="md" lineHeight="1.8">
          Presets and layer styles on top of the Panda design system. Use them on any element to handle details the
          tokens alone don&apos;t cover.
        </styled.p>

        <styled.ul
          mt="10"
          display="grid"
          gridTemplateColumns={{ base: "1fr", md: "repeat(2, minmax(0, 1fr))" }}
          gap="4"
        >
          {items.map((style) => (
            <li key={style.slug}>
              <StyleLink href={style.permalink}>
                <styled.span display="flex" alignItems="center" justifyContent="space-between" fontWeight="medium">
                  {style.title}
                  <Icon name="arrow-right" color="fg.subtle" />
                </styled.span>
                <styled.span textStyle="sm" color="fg.muted" lineHeight="1.6">
                  {style.description}
                </styled.span>
              </StyleLink>
            </li>
          ))}
        </styled.ul>
      </DocsPage.Article>
      <DocsPage.Toc toc={[]} />
    </DocsPage.Columns>
  )
}
