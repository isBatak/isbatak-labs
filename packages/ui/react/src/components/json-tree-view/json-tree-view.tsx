"use client"

import type { TreeNode } from "@zag-js/tree-view"
import * as treeView from "@zag-js/tree-view"
import {
  getAccessibleDescription,
  getRootNode,
  type JsonNode,
  type JsonNodeHastElement,
  type JsonNodePreviewOptions,
  jsonNodeToElement,
  keyPathToKey,
  nodeToString,
  nodeToValue,
} from "@zag-js/utils/json-tree"
import {
  type ComponentProps,
  createContext,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
  useContext,
  useMemo,
} from "react"
import { createSlotRecipeContext } from "@isbatak/panda-ds/jsx"
import { jsonTreeView } from "@isbatak/panda-ds/recipes"

import { Icon } from "../icon/icon"
import { TreeView } from "../tree-view/tree-view-parts"

interface JsonTreeViewOptions extends Partial<JsonNodePreviewOptions> {
  /** Whether to put quotes around the keys. */
  quotesOnKeys?: boolean | undefined
}

interface JsonTreeViewDataProps extends JsonTreeViewOptions {
  /** The value to show. */
  data: unknown
  /** How many levels start expanded. */
  defaultExpandedDepth?: number | undefined
}

export type UseJsonTreeViewProps = Omit<NonNullable<Parameters<typeof TreeView.useMachine>[0]>, "collection"> &
  JsonTreeViewDataProps

export type UseJsonTreeViewReturn = ReturnType<typeof TreeView.useMachine> & { options: JsonTreeViewOptions }

const OptionsContext = createContext<JsonTreeViewOptions>({})

const scope = { "data-scope": "json-tree-view" }

export function useJsonTreeView({
  data,
  defaultExpandedDepth = 1,
  quotesOnKeys,
  maxPreviewItems,
  collapseStringsAfterLength,
  groupArraysAfterLength,
  showNonenumerable,
  ...props
}: UseJsonTreeViewProps): UseJsonTreeViewReturn {
  const collection = useMemo(
    () => treeView.collection<JsonNode>({ nodeToValue, nodeToString, rootNode: getRootNode(data) }),
    [data],
  )
  const defaultExpandedValue = useMemo(() => {
    const values: string[] = []
    collection.visit({
      onEnter(node, indexPath) {
        if (indexPath.length === 0) return
        if (collection.isBranchNode(node) && indexPath.length <= defaultExpandedDepth) {
          values.push(collection.getNodeValue(node))
        }
      },
    })
    return values
  }, [collection, defaultExpandedDepth])
  const options = useMemo(() => {
    const given = {
      quotesOnKeys,
      maxPreviewItems,
      collapseStringsAfterLength,
      groupArraysAfterLength,
      showNonenumerable,
    }
    return Object.fromEntries(Object.entries(given).filter(([, value]) => value !== undefined)) as JsonTreeViewOptions
  }, [quotesOnKeys, maxPreviewItems, collapseStringsAfterLength, groupArraysAfterLength, showNonenumerable])
  const tree = TreeView.useMachine({
    defaultExpandedValue,
    typeahead: false,
    ...props,
    collection: collection as unknown as treeView.Props["collection"],
  })
  return { ...tree, options }
}

type TreeRootProviderProps = ComponentProps<typeof TreeView.RootProvider>

function JsonTreeRootProvider({
  value,
  ...props
}: Omit<TreeRootProviderProps, "value"> & { value: UseJsonTreeViewReturn }) {
  return (
    <OptionsContext.Provider value={value.options}>
      <TreeView.RootProvider {...scope} {...props} value={value} />
    </OptionsContext.Provider>
  )
}

type JsonTreeRootProps = Omit<TreeRootProviderProps, keyof UseJsonTreeViewProps | "value"> & UseJsonTreeViewProps

const optionKeys = [
  "data",
  "defaultExpandedDepth",
  "quotesOnKeys",
  "maxPreviewItems",
  "collapseStringsAfterLength",
  "groupArraysAfterLength",
  "showNonenumerable",
] as const

const machineKeys: readonly string[] = [...treeView.props, ...optionKeys]

function JsonTreeRoot(props: JsonTreeRootProps) {
  const entries = Object.entries(props)
  const own = Object.fromEntries(
    entries.filter(([key]) => machineKeys.includes(key)),
  ) as unknown as UseJsonTreeViewProps
  const local = Object.fromEntries(entries.filter(([key]) => !machineKeys.includes(key)))
  return <JsonTreeRootProvider {...local} value={useJsonTreeView(own)} />
}

function KeyNode({ node }: { node: JsonNode }) {
  const { quotesOnKeys } = useContext(OptionsContext)
  const key = keyPathToKey(node.keyPath)
  return (
    <>
      <span data-kind="key" suppressHydrationWarning data-non-enumerable={node.isNonEnumerable ? "" : undefined}>
        {quotesOnKeys ? `"${key}"` : key}
      </span>
      <span data-kind="colon">: </span>
    </>
  )
}

type RenderValue = (node: JsonNodeHastElement) => ReactNode

function ValueNode({ node, renderValue }: { node: JsonNodeHastElement; renderValue?: RenderValue | undefined }) {
  if (node.type === "text") return renderValue?.(node) ?? node.value
  const Element = node.tagName
  return (
    <Element
      data-root={node.properties.root ? "" : undefined}
      data-type={node.properties.nodeType}
      data-kind={node.properties.kind}
      suppressHydrationWarning
    >
      {node.children.map((child, index) => (
        <ValueNode key={index} node={child} renderValue={renderValue} />
      ))}
    </Element>
  )
}

interface NodeRenderProps {
  /** The icon that rotates when a branch opens. */
  arrow?: ReactElement | undefined
  /** A line down each open branch: `true` for the default one, or an element. */
  indentGuide?: boolean | ReactElement | undefined
  /** Renders a value. Return `undefined` to keep the default. */
  renderValue?: RenderValue | undefined
}

function TreeNodeRow({ node, indexPath, ...props }: NodeRenderProps & { node: JsonNode; indexPath: number[] }) {
  const { arrow, indentGuide, renderValue } = props
  const options = useContext(OptionsContext)
  const isBranch = TreeView.useContext()?.api.collection.isBranchNode(node as unknown as TreeNode)
  const value = useMemo(() => jsonNodeToElement(node, options), [node, options])
  const row = (
    <TreeView.Node
      {...scope}
      aria-label={getAccessibleDescription(node)}
      data-line={indexPath.reduce((sum, index) => sum + index, 1)}
      style={{ "--line-length": indexPath.length - 1 } as CSSProperties}
    >
      <TreeView.Cell {...scope}>
        {isBranch && arrow && (
          <TreeView.NodeIndicator {...scope} type="expanded">
            {arrow}
          </TreeView.NodeIndicator>
        )}
        <TreeView.NodeText {...scope}>
          {keyPathToKey(node.keyPath, { excludeRoot: true }) && <KeyNode node={node} />}
          <ValueNode node={value} renderValue={renderValue} />
        </TreeView.NodeText>
      </TreeView.Cell>
    </TreeView.Node>
  )
  return (
    <TreeView.NodeProvider node={node as unknown as TreeNode} indexPath={indexPath}>
      {isBranch ? (
        <TreeView.NodeGroup {...scope}>
          {row}
          <TreeView.NodeGroupContent {...scope}>
            {indentGuide === true ? <TreeView.IndentGuide /> : indentGuide}
            {node.children?.map((child, index) => (
              <TreeNodeRow key={index} {...props} node={child} indexPath={[...indexPath, index]} />
            ))}
          </TreeView.NodeGroupContent>
        </TreeView.NodeGroup>
      ) : (
        row
      )}
    </TreeView.NodeProvider>
  )
}

function JsonTree({
  arrow,
  indentGuide,
  renderValue,
  ...props
}: ComponentProps<typeof TreeView.Tree> & NodeRenderProps) {
  const collection = TreeView.useContext()?.api.collection
  const nodes = (collection?.getNodeChildren(collection.rootNode) ?? []) as unknown as JsonNode[]
  return (
    <TreeView.Tree {...scope} {...props}>
      {nodes.map((node, index) => (
        <TreeNodeRow
          key={index}
          arrow={arrow}
          indentGuide={indentGuide}
          renderValue={renderValue}
          node={node}
          indexPath={[index]}
        />
      ))}
    </TreeView.Tree>
  )
}

const { withProvider, withContext } = createSlotRecipeContext(jsonTreeView)

export const JsonTreeViewRoot = withProvider(JsonTreeRoot, "root")
export type JsonTreeViewRootProps = ComponentProps<typeof JsonTreeViewRoot>

export const JsonTreeViewRootProvider = withProvider(JsonTreeRootProvider, "root")
export type JsonTreeViewRootProviderProps = ComponentProps<typeof JsonTreeViewRootProvider>

const StyledJsonTreeViewTree = withContext(JsonTree, "tree")
export type JsonTreeViewTreeProps = ComponentProps<typeof StyledJsonTreeViewTree>

export function JsonTreeViewTree({ arrow, ...props }: JsonTreeViewTreeProps) {
  return <StyledJsonTreeViewTree arrow={arrow ?? <Icon name="chevron-right" />} {...props} />
}
