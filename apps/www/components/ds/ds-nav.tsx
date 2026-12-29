"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { styled } from "styled-system/jsx"

import { Icon } from "../ui/icon"
import type { DsNavNode, DsSection } from "./ds-nav-data"
import { DsNavTree } from "./ds-nav-tree"
import { sectionLabels, sectionOf } from "./ds-sections"

const SectionLink = styled(Link, {
  base: {
    display: "flex",
    alignItems: "center",
    gap: "2",
    h: "8",
    px: "3",
    borderRadius: "l2",
    textStyle: "sm",
    fontWeight: "medium",
    color: "fg",
    transitionProperty: "background",
    transitionDuration: "fast",
    focusVisibleRing: "inside",
    _icon: { color: "fg.muted" },
    _hover: { bg: "gray.subtle.alpha" },
    _currentPage: { bg: "gray.muted.alpha" },
  },
})

export type DsNavSections = Record<DsSection, DsNavNode[]>

export function DsNav({ sections }: { sections: DsNavSections }) {
  const pathname = usePathname()
  const section = sectionOf(pathname)
  const current = (href: string) => (pathname.startsWith(href) ? "page" : undefined)

  return (
    <styled.div display="flex" flexDirection="column" gap="6" h="full" minH="0">
      <styled.nav aria-label="Design system" display="flex" flexDirection="column" gap="0.5">
        <SectionLink href="/ds/components" aria-current={current("/ds/components")}>
          <Icon name="components" />
          Components
        </SectionLink>
        <SectionLink href="/ds/styles" aria-current={current("/ds/styles")}>
          <Icon name="color-picker" />
          Styles
        </SectionLink>
        <SectionLink href="/ds/icons" aria-current={current("/ds/icons")}>
          <Icon name="star" />
          Icons
        </SectionLink>
      </styled.nav>
      <styled.nav aria-label={sectionLabels[section]} flex="1" minH="0">
        <DsNavTree key={section} nodes={sections[section]} label={sectionLabels[section]} />
      </styled.nav>
    </styled.div>
  )
}
