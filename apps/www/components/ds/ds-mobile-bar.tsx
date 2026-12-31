"use client"

import { Portal } from "@isbatak/react-ui/portal"
import { Button } from "@isbatak/react-ui/button"
import { Drawer } from "@isbatak/react-ui/drawer"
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
        <Drawer.Positioner>
          <Drawer.Content>
            <Drawer.Grabber>
              <Drawer.GrabberIndicator />
            </Drawer.Grabber>
            <Drawer.Header>
              <Drawer.CloseTrigger asChild>
                <Button variant="ghost" size="xs" px="0" aspectRatio="square" aria-label="Close navigation">
                  <Icon size="sm" name="close" />
                </Button>
              </Drawer.CloseTrigger>
            </Drawer.Header>
            <Drawer.Body h="70dvh" pb="0">
              <DsNav sections={sections} />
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
