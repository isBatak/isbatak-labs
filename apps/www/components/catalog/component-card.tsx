import Link from "next/link"
import type { ComponentProps } from "react"
import { styled } from "styled-system/jsx"

import { DocLink } from "../docs/doc-link"
import { ExampleThumbnail } from "../examples/example-view"
import { Icon } from "../ui/icon"
import { staticThumbnails } from "./thumbs"

// Inline `styled()` configs: don't pass style props to these, the Panda transformer would drop the base styles.

function ComponentLink({ prototype, ...props }: ComponentProps<typeof Link> & { href: string; prototype: boolean }) {
  return prototype ? <DocLink {...props} /> : <Link prefetch {...props} />
}

export const CardGrid = styled("div", {
  base: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: "4",
    pb: "24",
    "@container (min-width: 36rem)": { gridTemplateColumns: "repeat(2, minmax(0, 1fr))" },
    "@container (min-width: 54rem)": { gridTemplateColumns: "repeat(3, minmax(0, 1fr))" },
  },
})

const Card = styled("article", {
  base: {
    "--card-inset": "{spacing.2}",
    position: "relative",
    display: "flex",
    flexDirection: "column",
    p: "var(--card-inset)",
    borderRadius: "l3",
    borderWidth: "1px",
    bg: "bg",
    transitionProperty: "border-color, box-shadow, translate",
    transitionDuration: "moderate",
    _hover: {
      borderColor: "border.emphasized",
      shadow: "md",
      translate: "0 -2px",
    },
    "&:has(a:focus-visible)": {
      outline: "2px solid",
      outlineColor: "colorPalette.focusRing",
      outlineOffset: "0.5",
    },
  },
})

const CardLink = styled(ComponentLink, {
  base: {
    outline: "none",
    _after: {
      content: '""',
      position: "absolute",
      inset: "0",
      zIndex: "1",
      borderRadius: "l3",
    },
  },
})

const Header = styled("div", {
  base: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "3",
    px: "2",
    pt: "1",
    pb: "2.5",
    textStyle: "sm",
  },
})

const Category = styled("span", {
  base: {
    minW: "0",
    truncate: true,
    color: "fg.subtle",
  },
})

const Action = styled("span", {
  base: {
    display: "inline-flex",
    alignItems: "center",
    gap: "1",
    flexShrink: "0",
    fontWeight: "medium",
    color: "fg.muted",
    transitionProperty: "color",
    transitionDuration: "fast",
    _groupHover: { color: "fg" },
  },
})

const Preview = styled("div", {
  base: {
    position: "relative",
    display: "grid",
    placeItems: "center",
    height: "64",
    overflow: "hidden",
    borderRadius: "max(token(radii.l1), calc(token(radii.l3) - var(--card-inset)))",
    borderWidth: "1px",
    borderStyle: "dashed",
    p: "2",
  },
})

const Body = styled("div", {
  base: {
    display: "flex",
    flexDirection: "column",
    gap: "1",
    px: "2",
    pt: "3.5",
    pb: "2",
  },
})

const Title = styled("h2", {
  base: {
    minW: "0",
    truncate: true,
    textStyle: "lg",
    fontWeight: "medium",
    letterSpacing: "tight",
  },
})

const Description = styled("p", {
  base: {
    textStyle: "sm",
    color: "fg.muted",
    truncate: true,
  },
})

export interface ComponentCardProps {
  slug: string
  href: string
  title: string
  description?: string | undefined
  category: string
  prototype: boolean
  example?: string | undefined
  action?: string
}

function StaticThumbnail({ slug }: { slug: string }) {
  const Thumbnail = staticThumbnails[slug]
  if (!Thumbnail) return null

  return (
    <styled.div display="contents" inert aria-hidden>
      <Thumbnail />
    </styled.div>
  )
}

export function ComponentCard(props: ComponentCardProps) {
  const { slug, href, title, description, category, prototype, example, action = "View component" } = props

  return (
    <Card className="group">
      <Header>
        <Category>{category}</Category>
        <Action>
          {action}
          <Icon name="chevron-right" />
        </Action>
      </Header>
      <Preview>{prototype ? example && <ExampleThumbnail id={example} /> : <StaticThumbnail slug={slug} />}</Preview>
      <Body>
        <Title>
          <CardLink href={href} prototype={prototype}>
            {title}
          </CardLink>
        </Title>
        {description && <Description>{description}</Description>}
      </Body>
    </Card>
  )
}
