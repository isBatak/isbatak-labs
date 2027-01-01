import { type Component, components, icons, styles } from "#site/content"

import { type NavNode, toNavNode } from "../layout/docs-page/nav-node"
import type { IconName } from "../ui/icon"
import type { DsSection } from "./ds-sections"

const categoryIcons: Record<Component["category"], IconName> = {
  Layout: "grid",
  Typography: "text-direction",
  Buttons: "pointer",
  "Date & Time": "calendar",
  Forms: "edit",
  Collections: "folder",
  Overlays: "window-restore",
  Navigation: "map-pin",
  Disclosure: "collapse",
  Feedback: "bell",
  "Data Display": "chart-pie",
}

function componentNodes(): NavNode[] {
  const groups = new Map<Component["category"], NavNode[]>()
  const visible = components.filter((component) => !component.hidden).toSorted((a, b) => a.title.localeCompare(b.title))
  for (const item of visible)
    groups.set(item.category, [...(groups.get(item.category) ?? []), toNavNode(item, "components")])
  return [...groups]
    .toSorted(([a], [b]) => a.localeCompare(b))
    .map(([title, children]) => ({ id: `category:${title}`, title, icon: categoryIcons[title], children }))
}

function styleNodes(): NavNode[] {
  return [
    { id: "/ds/styles", title: "Overview", permalink: "/ds/styles", icon: "home" },
    ...styles
      .toSorted((a, b) => a.order - b.order || a.title.localeCompare(b.title))
      .map((style) => toNavNode(style, "contrast")),
  ]
}

function iconNodes(): NavNode[] {
  return icons.toSorted((a, b) => a.order - b.order).map((doc) => toNavNode(doc, "star"))
}

const sectionNodes: Record<DsSection, () => NavNode[]> = {
  components: componentNodes,
  styles: styleNodes,
  icons: iconNodes,
}

export function dsNavNodes(section: DsSection): NavNode[] {
  return sectionNodes[section]()
}
