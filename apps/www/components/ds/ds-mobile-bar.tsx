"use client"

import { Button, CloseButton } from "@isbatak/react-ui/button"
import { Drawer } from "@isbatak/react-ui/drawer"
import { Portal } from "@isbatak/react-ui/portal"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import { styled } from "styled-system/jsx"

import { Icon } from "../ui/icon"
import { DsNav, type DsNavSections } from "./ds-nav"
import { sectionLabels, sectionOf } from "./ds-sections"

function NavDrawer({ sections }: { sections: DsNavSections }) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  return (
    <Drawer.Root open={open} onOpenChange={(details) => setOpen(details.open)} placement="bottom" float>
      <Drawer.Trigger asChild>
        <Button variant="ghost" size="xs" px="0" aspectRatio="square" aria-label="Open design system navigation">
          <Icon size="sm" name="menu" />
        </Button>
      </Drawer.Trigger>
      <Portal>
        <Drawer.Backdrop />
        <Drawer.Positioner p="2">
          <Drawer.Content rounded="2xl" h="calc(100dvh - {sizes.header} - {sizes.subnav} - {spacing.2})">
            <Drawer.Grabber>
              <Drawer.GrabberIndicator />
            </Drawer.Grabber>
            <Drawer.Header pt="0" pe="3">
              <Drawer.Title>Design system</Drawer.Title>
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
            <Drawer.Body px="3" pb="0">
              <DsNav sections={sections} variant="subtle" />
            </Drawer.Body>
          </Drawer.Content>
        </Drawer.Positioner>
      </Portal>
    </Drawer.Root>
  )
}

export function DsMobileBar({ sections }: { sections: DsNavSections }) {
  const label = sectionLabels[sectionOf(usePathname())]

  return (
    <styled.div
      display={{ base: "flex", lg: "none" }}
      alignItems="center"
      gap="2"
      position="fixed"
      insetX="0"
      top="{sizes.header}"
      zIndex="sticky"
      h="subnav"
      px={{ base: "5", md: "10" }}
      bg="bg.shell"
    >
      <NavDrawer sections={sections} />
      <styled.span textStyle="sm" fontWeight="medium">
        {label}
      </styled.span>
    </styled.div>
  )
}
