"use client"

import { Button, CloseButton } from "@isbatak/react-ui/button"
import { Drawer } from "@isbatak/react-ui/drawer"
import { Portal } from "@isbatak/react-ui/portal"
import { usePathname } from "next/navigation"
import { type ReactNode, useEffect, useState } from "react"

import { Icon } from "../../ui/icon"

export interface DocsPageNavDrawerProps {
  title: string
  children: ReactNode
}

export function DocsPageNavDrawer({ title, children }: DocsPageNavDrawerProps) {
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
          aria-label={`Open ${title.toLowerCase()} navigation`}
        >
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
              <Drawer.Title>{title}</Drawer.Title>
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
              {children}
            </Drawer.Body>
          </Drawer.Content>
        </Drawer.Positioner>
      </Portal>
    </Drawer.Root>
  )
}
