"use client"

import { ark } from "@isbatak/ark-kit/react/factory"
import { Item } from "@isbatak/react-ui/item"
import { NavigationMenu } from "@isbatak/react-ui/navigation-menu"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from "react"
import { css } from "styled-system/css"
import { styled } from "styled-system/jsx"
import type { LayoutContainerVariant } from "styled-system/recipes"

import { Seat, SeatIcon } from "../home/sponsors"
import { Icon, type IconName } from "../ui/icon"
import { LayoutContainer } from "./layout-container"
import { SPONSOR_URL } from "./site-links"

export interface NavEntry {
  title: string
  description?: string | undefined
  href: string
  external?: boolean | undefined
  icon?: IconName | undefined
}

type LayoutSize = LayoutContainerVariant["size"]

const viewportClass = css({
  "--height": "var(--viewport-height)",
  w: "full",
  transform: "none",
  bg: "currentBg",
  borderWidth: "0",
  borderBottomWidth: "1px",
  borderRadius: "none",
  boxShadow: "0 {spacing.4} {spacing.6} calc({spacing.3} * -1) {colors.black/20}",
  transitionDuration: "slower",
  _open: {
    animationName: "expand-height, fade-in",
    animationDuration: "slow",
    animationTimingFunction: "ease-in-smooth",
  },
  _closed: {
    animationName: "collapse-height, fade-out",
    animationDuration: "moderate",
    animationTimingFunction: "ease-in-smooth",
  },
  _motionReduce: { animationName: "fade-in" },
})

const contentClass = css({
  _open: {
    animationName: "fade-in",
    animationDuration: "slow",
    animationTimingFunction: "ease-out",
  },
  _closed: {
    animationName: "fade-out",
    animationDuration: "fast",
    animationTimingFunction: "ease-out",
  },
})

const PanelLinks = styled("div", {
  base: {
    "--slide-from-left-distance": "spacing.12",
    "--slide-from-right-distance": "spacing.12",
    "--slide-to-left-distance": "spacing.12",
    "--slide-to-right-distance": "spacing.12",
    flex: "1",
    minW: "0",
    display: "flex",
    flexDirection: "column",
    gap: "3",
    animationDuration: "slower",
    animationTimingFunction: "ease-in-smooth",
    animationFillMode: "both",
    "[data-slot=content][data-state=open][data-activation-direction=right] &": { animationName: "slide-from-right" },
    "[data-slot=content][data-state=open][data-activation-direction=left] &": { animationName: "slide-from-left" },
    "[data-slot=content][data-state=closed][data-activation-direction=right] &": { animationName: "slide-to-left" },
    "[data-slot=content][data-state=closed][data-activation-direction=left] &": { animationName: "slide-to-right" },
    _motionReduce: { animationName: "none!" },
  },
})

const Pill = styled("span", {
  base: {
    position: "absolute",
    zIndex: "-1",
    pointerEvents: "none",
    borderRadius: "l2",
    bg: "gray.muted.alpha",
    opacity: "0",
    transitionProperty: "left, width, opacity",
    transitionDuration: "slow",
    transitionTimingFunction: "ease-in-smooth",
    _open: { opacity: "1" },
    "&[data-instant]": { transitionProperty: "opacity" },
    _motionReduce: { transitionProperty: "opacity" },
  },
})

interface PillRect {
  left: number
  top: number
  width: number
  height: number
}

function getCurrentValue(pathname: string) {
  if (pathname.startsWith("/components")) return "components"
  if (pathname.startsWith("/ds")) return "ds"
  if (pathname.startsWith("/tools")) return "tools"
  if (pathname.startsWith("/blocks")) return "blocks"
  if (pathname.startsWith("/blog")) return "blog"
  return ""
}

function NavPill({ target }: { target: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [rect, setRect] = useState<PillRect | null>(null)
  const [instant, setInstant] = useState(true)

  useLayoutEffect(() => {
    const list = ref.current?.parentElement
    if (!list || !target) return
    const measure = () => {
      const node = list.querySelector<HTMLElement>(
        `[data-slot=trigger][data-value="${target}"], [data-slot=link][data-value="${target}"]`,
      )
      if (!node) return
      setRect({ left: node.offsetLeft, top: node.offsetTop, width: node.offsetWidth, height: node.offsetHeight })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(list)
    return () => observer.disconnect()
  }, [target])

  useLayoutEffect(() => {
    if (!rect) return
    const frame = requestAnimationFrame(() => setInstant(false))
    return () => cancelAnimationFrame(frame)
  }, [rect])

  return (
    <Pill
      ref={ref}
      aria-hidden
      data-state={target && rect ? "open" : "closed"}
      data-instant={instant ? "" : undefined}
      style={rect ?? undefined}
    />
  )
}

const Backdrop = styled("div", {
  base: {
    position: "fixed",
    insetX: "0",
    bottom: "0",
    top: "{sizes.header}",
    pointerEvents: "none",
    bg: "bg/40",
    backdropFilter: "blur({blurs.md})",
    opacity: "0",
    transitionProperty: "opacity",
    transitionDuration: "moderate",
    transitionTimingFunction: "ease-in-smooth",
    _open: { opacity: "1" },
  },
})

const LinkGrid = styled("div", {
  base: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    alignContent: "start",
    gap: "1",
  },
})

const LinkIcon = styled("span", {
  base: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: "0",
    boxSize: "9",
    borderWidth: "1px",
    borderRadius: "l2",
    bg: "bg.panel",
    color: "fg.muted",
    transitionProperty: "color, border-color",
    transitionDuration: "fast",
    _groupHover: { color: "fg", borderColor: "border.emphasized" },
    _groupFocusVisible: { color: "fg", borderColor: "border.emphasized" },
  },
})

const LinkText = styled("span", {
  base: {
    display: "flex",
    flexDirection: "column",
    gap: "0.5",
    minW: "0",
  },
})

const LinkTitle = styled("span", {
  base: {
    display: "inline-flex",
    alignItems: "center",
    gap: "1.5",
    textStyle: "sm",
    fontWeight: "medium",
    color: "fg",
  },
})

const LinkDescription = styled("span", {
  base: {
    textStyle: "xs",
    lineHeight: "1.5",
    color: "fg.muted",
    lineClamp: "2",
  },
})

const ContentLink = styled(ark.a, {
  base: {
    display: "flex",
    alignItems: "flex-start",
    gap: "3",
    p: "3",
    borderRadius: "l2",
    outline: "none",
    transitionProperty: "background",
    transitionDuration: "fast",
    _hover: { bg: "gray.subtle.alpha" },
    _focusVisible: { bg: "gray.subtle.alpha" },
    _currentPage: { bg: "gray.subtle.alpha" },
  },
})

function SponsorCard() {
  return (
    <styled.div display={{ base: "none", lg: "grid" }} w="xs" flexShrink="0">
      <Seat data-open="" href={SPONSOR_URL} target="_blank" rel="noopener">
        <SeatIcon>
          <Icon name="plus" />
        </SeatIcon>
        <styled.span display="block" textStyle="sm">
          Sponsor
          <styled.span display="block" mt="1" color="fg.muted">
            Claim this seat
          </styled.span>
        </styled.span>
      </Seat>
    </styled.div>
  )
}

function FooterAction({ href, label, current }: { href: string; label: string; current: boolean }) {
  return (
    <NavigationMenu.Link unstyled asChild current={current}>
      <Item.Root asChild surface="subtle" mt="auto">
        <Link href={href}>
          <Item.Content>
            <Item.Title textStyle="sm">{label}</Item.Title>
          </Item.Content>
          <Item.Actions>
            <Icon name="arrow-right" />
          </Item.Actions>
        </Link>
      </Item.Root>
    </NavigationMenu.Link>
  )
}

function Panel({ size, footer, children }: { size: LayoutSize | undefined; footer?: ReactNode; children: ReactNode }) {
  return (
    <LayoutContainer size={size} display="flex" gap="8" py="6" ps={{ base: "5", md: "10" }} pe={{ base: "3", md: "8" }}>
      <PanelLinks>
        <LinkGrid>{children}</LinkGrid>
        {footer}
      </PanelLinks>
      <SponsorCard />
    </LayoutContainer>
  )
}

function EntryLink({ entry, pathname }: { entry: NavEntry; pathname: string }) {
  const body = (
    <>
      {entry.icon && (
        <LinkIcon>
          <Icon name={entry.icon} />
        </LinkIcon>
      )}
      <LinkText>
        <LinkTitle>
          {entry.title}
          {entry.external && <Icon name="external-link" color="fg.subtle" />}
        </LinkTitle>
        {entry.description && <LinkDescription>{entry.description}</LinkDescription>}
      </LinkText>
    </>
  )

  if (entry.external) {
    return (
      <ContentLink className="group" href={entry.href} target="_blank" rel="noopener">
        {body}
      </ContentLink>
    )
  }

  return (
    <ContentLink asChild className="group" aria-current={pathname === entry.href ? "page" : undefined}>
      <Link href={entry.href}>{body}</Link>
    </ContentLink>
  )
}

function Section({
  value,
  label,
  href,
  current,
  children,
}: {
  value: string
  label: string
  href: string
  current: boolean
  children: ReactNode
}) {
  return (
    <NavigationMenu.Item value={value} position="static">
      <NavigationMenu.Trigger
        asChild
        data-current={current ? "" : undefined}
        onClick={(event: MouseEvent) => {
          if (event.detail === 0) event.preventDefault()
        }}
      >
        <Link href={href}>
          {label}
          {/* <Icon name="chevron-down" /> */}
        </Link>
      </NavigationMenu.Trigger>
      <NavigationMenu.Content className={contentClass} w="full" p="0" px="2">
        {children}
      </NavigationMenu.Content>
    </NavigationMenu.Item>
  )
}

interface HeaderNavProps {
  prototypes: NavEntry[]
  tools: NavEntry[]
  blocks: NavEntry[]
  size?: LayoutSize | undefined
}

export function HeaderNav({ prototypes, tools, blocks, size }: HeaderNavProps) {
  const pathname = usePathname()
  const [value, setValue] = useState("")
  const currentValue = getCurrentValue(pathname)

  useLayoutEffect(() => () => setValue(""), [])

  return (
    <NavigationMenu.Root
      aria-label="Main"
      value={value}
      onValueChange={(details) => setValue(details.value)}
      position="static"
      display={{ base: "none", md: "flex" }}
    >
      <NavigationMenu.List>
        <NavPill target={value || currentValue} />
        <Section value="components" label="Experiments" href="/components" current={pathname.startsWith("/components")}>
          <Panel
            size={size}
            footer={<FooterAction href="/components" label="All prototypes" current={pathname === "/components"} />}
          >
            {prototypes.map((entry) => (
              <EntryLink key={entry.href} entry={entry} pathname={pathname} />
            ))}
          </Panel>
        </Section>
        <Section value="ds" label="DS" href="/ds/components" current={pathname.startsWith("/ds")}>
          <Panel size={size}>
            <EntryLink
              entry={{
                title: "Installation",
                description: "Add @isbatak/panda-ds to Panda CSS and copy in the components you need.",
                href: "/ds/installation",
                icon: "download",
              }}
              pathname={pathname}
            />
            <EntryLink
              entry={{
                title: "Components",
                description: "Zag components styled with the design system recipes.",
                href: "/ds/components",
                icon: "components",
              }}
              pathname={pathname}
            />
            <EntryLink
              entry={{
                title: "Styles",
                description: "Style props that extend the design system, like concentric radius.",
                href: "/ds/styles",
                icon: "color-picker",
              }}
              pathname={pathname}
            />
          </Panel>
        </Section>
        <Section value="tools" label="Tools" href="/tools" current={pathname.startsWith("/tools")}>
          <Panel size={size} footer={<FooterAction href="/tools" label="All tools" current={pathname === "/tools"} />}>
            {tools.map((entry) => (
              <EntryLink key={entry.href} entry={entry} pathname={pathname} />
            ))}
          </Panel>
        </Section>
        <Section value="blocks" label="Blocks" href="/blocks" current={pathname.startsWith("/blocks")}>
          <Panel
            size={size}
            footer={<FooterAction href="/blocks" label="All blocks" current={pathname === "/blocks"} />}
          >
            {blocks.map((entry) => (
              <EntryLink key={entry.href} entry={entry} pathname={pathname} />
            ))}
          </Panel>
        </Section>
        <NavigationMenu.Item value="blog" position="static">
          <NavigationMenu.Link asChild current={pathname.startsWith("/blog")}>
            <Link href="/blog">Blog</Link>
          </NavigationMenu.Link>
        </NavigationMenu.Item>
      </NavigationMenu.List>
      <Backdrop aria-hidden data-state={value ? "open" : "closed"} />
      <NavigationMenu.ViewportPositioner pt="0" style={{ inset: "100% 0 auto", width: "auto", transform: "none" }}>
        <NavigationMenu.Viewport className={viewportClass} />
      </NavigationMenu.ViewportPositioner>
    </NavigationMenu.Root>
  )
}
