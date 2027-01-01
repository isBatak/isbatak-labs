"use client"

import { Item } from "@isbatak/react-ui/item"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { styled } from "styled-system/jsx"

import { DocsPageNav } from "../layout/docs-page/nav"
import type { NavNode } from "../layout/docs-page/nav-node"
import { Icon } from "../ui/icon"
import { dsPermalink } from "./ds-framework"
import { type DsSection, sectionLabels, sectionOf } from "./ds-sections"

export type DsNavSections = Record<DsSection, NavNode[]>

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
      <DocsPageNav
        key={section}
        nodes={sections[section]}
        label={sectionLabels[section]}
        current={dsPermalink(pathname)}
        variant={variant}
      />
    </styled.div>
  )
}
