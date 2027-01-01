"use client"

import { Drawer } from "@isbatak/react-ui/drawer"
import { Portal } from "@isbatak/react-ui/portal"
import { Button, CloseButton } from "@isbatak/react-ui/button"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import { styled } from "styled-system/jsx"

import { Icon } from "../ui/icon"

const NavLink = styled(Link, {
  base: {
    display: "flex",
    alignItems: "center",
    h: "12",
    px: "3",
    rounded: "l2",
    textStyle: "md",
    fontWeight: "medium",
    color: "fg.muted",
    _hover: { bg: "colorPalette.subtle.alpha", color: "fg" },
    _currentPage: { bg: "colorPalette.muted.alpha", color: "fg" },
  },
})

export function MobileNav() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  return (
    <Drawer.Root open={open} onOpenChange={(details) => setOpen(details.open)} placement="bottom" float>
      <Drawer.Trigger asChild>
        <Button
          variant="ghost"
          size="xs"
          px="0"
          aspectRatio="square"
          display={{ base: "inline-flex", md: "none" }}
          aria-label="Open navigation menu"
        >
          <Icon size="sm" name="menu" />
        </Button>
      </Drawer.Trigger>
      <Portal>
        <Drawer.Backdrop />
        <Drawer.Positioner p="2">
          <Drawer.Content rounded="2xl">
            <Drawer.Grabber>
              <Drawer.GrabberIndicator />
            </Drawer.Grabber>
            <Drawer.Header pt="0" pe="3">
              <Drawer.Title>Menu</Drawer.Title>
              <Drawer.CloseTrigger asChild position="static">
                <CloseButton
                  variant="subtle"
                  size="xs"
                  bg="colorPalette.muted.alpha"
                  _hover={{ bg: "colorPalette.emphasized.alpha" }}
                  aria-label="Close navigation"
                >
                  <Icon size="sm" name="close" />
                </CloseButton>
              </Drawer.CloseTrigger>
            </Drawer.Header>
            <Drawer.Body px="3">
              <styled.nav aria-label="Main" display="flex" flexDirection="column" gap="1" pb="4">
                <NavLink href="/components" aria-current={pathname.startsWith("/components") ? "page" : undefined}>
                  Experiments
                </NavLink>
                <NavLink href="/ds/components" aria-current={pathname.startsWith("/ds") ? "page" : undefined}>
                  DS
                </NavLink>
                <NavLink href="/tools" aria-current={pathname.startsWith("/tools") ? "page" : undefined}>
                  Tools
                </NavLink>
                <NavLink href="/blocks" aria-current={pathname.startsWith("/blocks") ? "page" : undefined}>
                  Blocks
                </NavLink>
                <NavLink href="/blog" aria-current={pathname.startsWith("/blog") ? "page" : undefined}>
                  Blog
                </NavLink>
              </styled.nav>
            </Drawer.Body>
          </Drawer.Content>
        </Drawer.Positioner>
      </Portal>
    </Drawer.Root>
  )
}
