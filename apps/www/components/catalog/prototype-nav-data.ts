import { prototypes } from "#site/content"

import { type NavNode, toNavNode } from "../layout/docs-page/nav-node"

export const prototypeNavNodes = (): NavNode[] => [
  { id: "/components", title: "Overview", permalink: "/components", icon: "home" },
  ...prototypes
    .toSorted((a, b) => a.order - b.order)
    .map((prototype) => ({ ...toNavNode(prototype, "components"), prototype: true })),
]
