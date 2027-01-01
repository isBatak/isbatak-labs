"use client"

import { SearchInput } from "@isbatak/react-ui/search-input"
import { TreeView, createTreeCollection } from "@isbatak/react-ui/tree-view"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { type ComponentProps, useMemo, useState } from "react"
import { styled } from "styled-system/jsx"

import { DocLink } from "../../docs/doc-link"
import { Icon } from "../../ui/icon"
import type { NavNode } from "./nav-node"

const Count = styled("span", {
  base: {
    ms: "auto",
    textStyle: "xs",
    color: "fg.subtle",
    fontVariantNumeric: "tabular-nums",
  },
})

const Empty = styled("p", {
  base: {
    px: "3",
    py: "2",
    textStyle: "sm",
    color: "fg.subtle",
  },
})

const matchNodes = (nodes: NavNode[], term: string): NavNode[] =>
  nodes.flatMap((node) => {
    if (node.title.toLowerCase().includes(term)) return [node]
    const children = node.children ? matchNodes(node.children, term) : []
    return children.length > 0 ? [{ ...node, children }] : []
  })

const branchIds = (nodes: NavNode[]): string[] =>
  nodes.flatMap((node) => (node.children ? [node.id, ...branchIds(node.children)] : []))

const branchesOf = (nodes: NavNode[], permalink: string): string[] =>
  nodes.flatMap((node) => {
    if (!node.children) return []
    const inner = branchesOf(node.children, permalink)
    const contains = inner.length > 0 || node.children.some((child) => child.permalink === permalink)
    return contains ? [node.id, ...inner] : []
  })

function NodeLink({
  prototype,
  ...props
}: ComponentProps<typeof Link> & { href: string; prototype?: boolean | undefined }) {
  return prototype ? <DocLink {...props} /> : <Link prefetch {...props} />
}

export interface DocsPageNavProps {
  nodes: NavNode[]
  label: string
  current?: string
  variant: "raised" | "subtle"
}

export function DocsPageNav({ nodes, label, current, variant }: DocsPageNavProps) {
  const path = usePathname()
  const pathname = current ?? path
  const [query, setQuery] = useState("")
  const [expanded, setExpanded] = useState(() => branchesOf(nodes, pathname))
  const [expandedFor, setExpandedFor] = useState(pathname)

  if (expandedFor !== pathname) {
    setExpandedFor(pathname)
    setExpanded((previous) => [...new Set([...previous, ...branchesOf(nodes, pathname)])])
  }

  const term = query.trim().toLowerCase()
  const visible = useMemo(() => (term ? matchNodes(nodes, term) : nodes), [nodes, term])
  const collection = useMemo(
    () =>
      createTreeCollection<NavNode>({
        nodeToValue: (node) => node.id,
        nodeToString: (node) => node.title,
        rootNode: {
          id: "ROOT",
          title: "",
          icon: "components",
          children: visible,
        },
      }),
    [visible],
  )

  return (
    <styled.nav aria-label={label} display="flex" flexDirection="column" gap="3" flex="1" minH="0" h="full">
      <SearchInput.Root size="sm" variant="subtle" value={query} onValueChange={(details) => setQuery(details.value)}>
        <SearchInput.Control>
          <SearchInput.Icon>
            <Icon name="search" />
          </SearchInput.Icon>
          <SearchInput.Input
            bg="colorPalette.muted.alpha"
            placeholder={`Filter ${label.toLowerCase()}`}
            aria-label={`Filter ${label.toLowerCase()}`}
          />
          <SearchInput.ClearTrigger>
            <Icon name="close" />
          </SearchInput.ClearTrigger>
        </SearchInput.Control>
      </SearchInput.Root>

      <styled.div minH="0" flex="1" overflowY="auto" pb="16">
        {visible.length === 0 ? (
          <Empty>No matches</Empty>
        ) : (
          <TreeView.Root
            collection={collection}
            variant={variant}
            selectedValue={[pathname]}
            expandedValue={term ? branchIds(visible) : expanded}
            onExpandedChange={(details) => {
              if (!term) setExpanded(details.expandedValue)
            }}
            aria-label={label}
          >
            <TreeView.Tree>
              <TreeView.Nodes<NavNode>
                indentGuide={<TreeView.IndentGuide />}
                render={({ node, nodeState }) =>
                  nodeState.isBranch ? (
                    <TreeView.Node>
                      <TreeView.NodeIndicator />
                      <Icon name={node.icon} />
                      <TreeView.NodeText>{node.title}</TreeView.NodeText>
                      <Count>{node.children?.length}</Count>
                    </TreeView.Node>
                  ) : (
                    <TreeView.Node asChild>
                      <NodeLink
                        href={node.permalink ?? "#"}
                        prototype={node.prototype}
                        aria-current={node.permalink === pathname ? "page" : undefined}
                      >
                        <Icon name={node.icon} />
                        <TreeView.NodeText>{node.title}</TreeView.NodeText>
                      </NodeLink>
                    </TreeView.Node>
                  )
                }
              />
            </TreeView.Tree>
          </TreeView.Root>
        )}
      </styled.div>
    </styled.nav>
  )
}
