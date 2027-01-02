import { blocks, prototypes, tools } from "#site/content"
import { Button } from "@isbatak/react-ui/button"
import { Wordmark } from "@isbatak/react-ui/wordmark"
import Link from "next/link"
import { styled } from "styled-system/jsx"
import type { LayoutContainerVariant } from "styled-system/recipes"

import { AccountMenu } from "../auth/account-menu"
import { loginEnabled } from "../auth/login-enabled"
import { ColorModeButton } from "../color-mode-button"
import { Icon, type IconName } from "../ui/icon"
import { HeaderNav, type NavEntry } from "./header-nav"
import { LayoutContainer } from "./layout-container"
import { MobileNav } from "./mobile-nav"
import { REPO_URL } from "./site-links"

const Separator = styled("div", {
  base: {
    flexShrink: "0",
    width: "1px",
    height: "5",
    bg: "border",
  },
})

const prototypeEntries: NavEntry[] = prototypes
  .toSorted((a, b) => a.order - b.order)
  .map(({ title, description, permalink, icon }) => ({
    title,
    description,
    href: permalink,
    icon: icon as IconName | undefined,
  }))

const toolEntries: NavEntry[] = tools
  .toSorted((a, b) => a.order - b.order)
  .map(({ title, description, permalink, external, icon }) => ({
    title,
    description,
    href: permalink,
    external,
    icon: icon as IconName,
  }))

const blockEntries: NavEntry[] = blocks
  .toSorted((a, b) => a.order - b.order)
  .map(({ title, description, permalink, icon }) => ({
    title,
    description,
    href: permalink,
    icon: icon as IconName,
  }))

export interface SiteHeaderProps {
  size?: LayoutContainerVariant["size"]
  shell?: boolean
}

export function SiteHeader({ size, shell }: SiteHeaderProps) {
  return (
    <styled.nav
      aria-label="Site"
      position={shell ? { base: "fixed", lg: "sticky" } : "sticky"}
      insetX={shell ? { base: "0", lg: "auto" } : undefined}
      top="0"
      zIndex="banner"
      bg={shell ? "bg.shell" : "bg"}
      px="2"
      maxW="100vw"
      overflowX="clip"
    >
      <LayoutContainer
        size={size}
        display="flex"
        alignItems="center"
        gap={{ base: "2", sm: "4" }}
        h="header"
        position="static"
        ps={{ base: "5", md: "10" }}
        pe={{ base: "3", md: "8" }}
      >
        <Link href="/">
          <Wordmark />
        </Link>
        <Separator aria-hidden mx="2" display={{ base: "none", md: "block" }} />
        <HeaderNav prototypes={prototypeEntries} tools={toolEntries} blocks={blockEntries} size={size} />
        <styled.div flex="1" />
        <styled.div display="flex" alignItems="center">
          <Button asChild variant="ghost" size="xs" px="0" icon>
            <a href={REPO_URL} target="_blank" rel="noopener" aria-label="GitHub repository">
              <Icon size="sm" name="brand-github" />
            </a>
          </Button>
          <Separator aria-hidden mx="2" />
          <ColorModeButton />
          {loginEnabled && <AccountMenu />}
          <MobileNav />
        </styled.div>
      </LayoutContainer>
    </styled.nav>
  )
}
