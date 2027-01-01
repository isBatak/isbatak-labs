"use client"

import { Item } from "@isbatak/react-ui/item"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { styled } from "styled-system/jsx"

import { Icon } from "../ui/icon"
import type { DsNavNode, DsSection } from "./ds-nav-data"
import { DsNavTree } from "./ds-nav-tree"
import { sectionLabels, sectionOf } from "./ds-sections"

export type DsNavSections = Record<DsSection, DsNavNode[]>

interface DsNavProps {
  sections: DsNavSections
  variant: "raised" | "subtle"
}

export function DsNav({ sections, variant }: DsNavProps) {
  const pathname = usePathname()
  const section = sectionOf(pathname)
  const current = (href: string) => (pathname.startsWith(href) ? "page" : undefined)

  return (
    <styled.div display="flex" flexDirection="column" gap="6" h="full" minH="0">
      <Item.Group asChild size="sm" variant={variant} gap="0.5">
        <nav aria-label="Design system">
          <Item.Root asChild>
            <Link href="/ds/components" aria-current={current("/ds/components")}>
              <Item.Media>
                <Icon name="components" />
              </Item.Media>
              <Item.Content>
                <Item.Title>Components</Item.Title>
              </Item.Content>
            </Link>
          </Item.Root>
          <Item.Root asChild>
            <Link href="/ds/styles" aria-current={current("/ds/styles")}>
              <Item.Media>
                <Icon name="color-picker" />
              </Item.Media>
              <Item.Content>
                <Item.Title>Styles</Item.Title>
              </Item.Content>
            </Link>
          </Item.Root>
          <Item.Root asChild>
            <Link href="/ds/icons" aria-current={current("/ds/icons")}>
              <Item.Media>
                <Icon name="star" />
              </Item.Media>
              <Item.Content>
                <Item.Title>Icons</Item.Title>
              </Item.Content>
            </Link>
          </Item.Root>
        </nav>
      </Item.Group>
      <styled.nav aria-label={sectionLabels[section]} flex="1" minH="0">
        <DsNavTree key={section} nodes={sections[section]} label={sectionLabels[section]} variant={variant} />
      </styled.nav>
    </styled.div>
  )
}
