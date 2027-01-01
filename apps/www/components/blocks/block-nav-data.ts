import { type NavNode, toNavNode } from "../layout/docs-page/nav-node"
import { sortedBlocks } from "./block-meta"

export const blockNavNodes = (): NavNode[] => [
  { id: "/blocks", title: "Overview", permalink: "/blocks", icon: "home" },
  ...sortedBlocks().map((block) => toNavNode(block, "components")),
]
