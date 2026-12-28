"use client"

import { Box } from "@isbatak/react-ui/box"
import { CloseButton, IconButton } from "@isbatak/react-ui/button"
import { Flex } from "@isbatak/react-ui/flex"
import { EndIcon, Icon } from "@isbatak/react-ui/icon"
import { ScrollArea, useScrollArea } from "@isbatak/react-ui/scroll-area"
import { Sidebar } from "@isbatak/react-ui/sidebar"
import { Stack } from "@isbatak/react-ui/stack"
import { Tabs } from "@isbatak/react-ui/tabs"
import { Text } from "@isbatak/react-ui/text"
import { Fragment, useEffect, useId, useRef, useState } from "react"

interface Tab {
  id: string
  title: string
}

type Folder = "all" | "travel" | "home" | "archive"

const revealMargin = 32

function revealSelectedTab(viewport: HTMLElement, behavior: ScrollBehavior) {
  const tab = viewport.querySelector("[role=tab][aria-selected=true]")
  if (!tab) return
  const view = viewport.getBoundingClientRect()
  const box = tab.getBoundingClientRect()
  if (box.left < view.left + revealMargin) {
    viewport.scrollBy({ left: box.left - view.left - revealMargin, behavior })
  } else if (box.right > view.right - revealMargin) {
    viewport.scrollBy({
      left: box.right - view.right + revealMargin,
      behavior,
    })
  }
}

export function FolderTabs() {
  const sidebarId = useId()
  const [open, setOpen] = useState(false)
  const [folder, setFolder] = useState<Folder>("all")
  const [tabs, setTabs] = useState<Tab[]>([
    { id: "trip", title: "Trip" },
    { id: "ideas", title: "Ideas" },
    { id: "groceries", title: "Groceries" },
    { id: "reading", title: "Reading list" },
  ])
  const [selected, setSelected] = useState<string | null>("trip")
  const nextNote = useRef(1)
  const viewport = useRef<HTMLDivElement>(null)
  const scrollArea = useScrollArea()

  useEffect(() => {
    const element = viewport.current
    if (!element) return
    revealSelectedTab(element, "smooth")
    let observed = false
    const observer = new ResizeObserver(() => {
      if (observed) revealSelectedTab(element, "instant")
      observed = true
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [selected])

  const addTab = () => {
    const number = nextNote.current
    nextNote.current += 1
    const id = `note-${number}`
    setTabs((current) => [...current, { id, title: `Note ${number}` }])
    setSelected(id)
  }

  const closeTab = (id: string) => {
    const index = tabs.findIndex((tab) => tab.id === id)
    const rest = tabs.filter((tab) => tab.id !== id)
    setTabs(rest)
    if (selected === id) setSelected(rest[Math.min(index, rest.length - 1)].id)
  }

  const scrollTabs = (direction: 1 | -1) => {
    const element = viewport.current
    if (!element) return
    element.scrollBy({
      left: direction * element.clientWidth * 0.75,
      behavior: "smooth",
    })
  }

  const showStart = scrollArea.api.hasOverflowX && !scrollArea.api.isAtLeft
  const showEnd = scrollArea.api.hasOverflowX && !scrollArea.api.isAtRight
  const flushStart = open && selected === tabs[0]?.id && !showStart

  return (
    <Box
      position="relative"
      w="full"
      display="flex"
      h="80"
      p="0.5"
      bg="bg"
      borderWidth="{spacing.px}"
      borderRadius="l3"
    >
      <IconButton
        position="absolute"
        top="1"
        insetStart="0.5"
        zIndex="2"
        size="xs"
        variant="subtle"
        aria-label={open ? "Close sidebar" : "Open sidebar"}
        aria-expanded={open}
        aria-controls={sidebarId}
        onClick={() => setOpen((value) => !value)}
      >
        <Icon name="menu-hamburger" />
      </IconButton>

      <Sidebar.Root
        id={sidebarId}
        aria-label="Notes"
        inert={!open}
        w={open ? "60" : "0"}
        py="0"
        gap="0"
        overflow="hidden"
        transitionTimingFunction="ease-in-out"
      >
        <Box
          w="60"
          opacity={open ? "1" : "0"}
          scale={open ? "1" : "0.96"}
          transformOrigin="top left"
          transitionProperty="opacity, scale"
          transitionDuration="moderate"
          transitionTimingFunction="ease-in-out"
        >
          <Flex h="9" ps="10" alignItems="center" gap="2">
            <Icon name="edit" />
            <Text textStyle="sm" fontWeight="semibold">
              Notes
            </Text>
          </Flex>
          <Sidebar.Section mt="3" px="0" pe="2">
            <Sidebar.SectionContent>
              <Sidebar.MenuItem aria-current={folder === "all" || undefined} onClick={() => setFolder("all")}>
                <Sidebar.MenuItemStartElement>
                  <Icon name="file-text" />
                </Sidebar.MenuItemStartElement>
                <Sidebar.MenuItemText>All notes</Sidebar.MenuItemText>
              </Sidebar.MenuItem>
              <Sidebar.MenuItem aria-current={folder === "travel" || undefined} onClick={() => setFolder("travel")}>
                <Sidebar.MenuItemStartElement>
                  <Icon name="map-pin" />
                </Sidebar.MenuItemStartElement>
                <Sidebar.MenuItemText>Travel</Sidebar.MenuItemText>
              </Sidebar.MenuItem>
              <Sidebar.MenuItem aria-current={folder === "home" || undefined} onClick={() => setFolder("home")}>
                <Sidebar.MenuItemStartElement>
                  <Icon name="home" />
                </Sidebar.MenuItemStartElement>
                <Sidebar.MenuItemText>Home</Sidebar.MenuItemText>
              </Sidebar.MenuItem>
              <Sidebar.MenuItem aria-current={folder === "archive" || undefined} onClick={() => setFolder("archive")}>
                <Sidebar.MenuItemStartElement>
                  <Icon name="archive" />
                </Sidebar.MenuItemStartElement>
                <Sidebar.MenuItemText>Archive</Sidebar.MenuItemText>
              </Sidebar.MenuItem>
            </Sidebar.SectionContent>
          </Sidebar.Section>
        </Box>
      </Sidebar.Root>

      <Tabs.Root
        value={selected}
        onValueChange={(details) => setSelected(details.value)}
        variant="folder"
        size="sm"
        display="flex"
        flexDirection="column"
        flex="1"
        minW="0"
        css={flushStart ? { "--tabs-edge-start": "0px" } : undefined}
      >
        <Flex alignItems="center">
          <Box
            flexShrink="0"
            w={open ? "0" : "calc({sizes.8} + {spacing.0.5} - {radii.l3})"}
            transitionProperty="width"
            transitionDuration="moderate"
            transitionTimingFunction="ease-in-out"
          />
          <ScrollArea.RootProvider value={scrollArea} flex="1" minW="0" h="auto" mb="-px" zIndex="1" shadowOverflow>
            <ScrollArea.Viewport overflowY="hidden" ref={viewport}>
              <ScrollArea.Content w="max-content">
                <Tabs.List
                  mb="0"
                  ps={open ? "0" : "{radii.l3}"}
                  pe="calc({radii.l3} * 2)"
                  transitionProperty="padding-inline-start"
                  transitionDuration="moderate"
                  transitionTimingFunction="ease-in-out"
                >
                  {tabs.map((tab) => (
                    <Fragment key={tab.id}>
                      <Tabs.Trigger value={tab.id} minW="36">
                        <Tabs.TriggerLabel flex="1" textAlign="start">
                          {tab.title}
                        </Tabs.TriggerLabel>
                        {tabs.length > 1 && (
                          <EndIcon>
                            <CloseButton
                              asChild
                              size="3xs"
                              css={{
                                "@media (hover: hover)": {
                                  opacity: "0",
                                  "[role=tab]:hover &": { opacity: "1" },
                                },
                              }}
                              aria-label={`Close ${tab.title}`}
                              onClick={(event) => {
                                event.stopPropagation()
                                closeTab(tab.id)
                              }}
                            >
                              <span>
                                <Icon name="close" />
                              </span>
                            </CloseButton>
                          </EndIcon>
                        )}
                      </Tabs.Trigger>
                      <Tabs.Separator />
                    </Fragment>
                  ))}
                  <Tabs.Indicator />
                </Tabs.List>
              </ScrollArea.Content>
            </ScrollArea.Viewport>
            <IconButton
              position="absolute"
              insetBlock="0"
              insetStart="calc({radii.l3} + {spacing.0.5})"
              my="auto"
              size="xs"
              variant="subtle"
              aria-label="Scroll tabs left"
              opacity={showStart ? "1" : "0"}
              visibility={showStart ? "visible" : "hidden"}
              transitionProperty="opacity, visibility"
              transitionDuration="fast"
              onClick={() => scrollTabs(-1)}
            >
              <Icon name="chevron-left" />
            </IconButton>
            <IconButton
              position="absolute"
              insetBlock="0"
              insetEnd="1"
              my="auto"
              size="xs"
              variant="subtle"
              aria-label="Scroll tabs right"
              opacity={showEnd ? "1" : "0"}
              visibility={showEnd ? "visible" : "hidden"}
              transitionProperty="opacity, visibility"
              transitionDuration="fast"
              onClick={() => scrollTabs(1)}
            >
              <Icon name="chevron-right" />
            </IconButton>
          </ScrollArea.RootProvider>
          <IconButton flexShrink="0" size="xs" variant="subtle" aria-label="New tab" onClick={addTab}>
            <Icon name="plus" />
          </IconButton>
        </Flex>
        {tabs.map((tab) => (
          <Tabs.Content key={tab.id} value={tab.id} flex="1" minH="0">
            <Stack gap="4">
              <Text textStyle="sm" fontWeight="medium">
                {tab.title}
              </Text>
              <Box h="3" w="2/3" bg="bg.emphasized" borderRadius="l1" />
              <Box h="3" w="1/2" bg="bg.emphasized" borderRadius="l1" />
              <Box h="20" bg="bg.emphasized" borderRadius="l2" />
            </Stack>
          </Tabs.Content>
        ))}
      </Tabs.Root>
    </Box>
  )
}
