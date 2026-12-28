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
import type { MaybeAccessor } from "@isbatak/ark-kit/solid"
import type { TreeNode } from "@zag-js/tree-view"
import * as treeView from "@zag-js/tree-view"
import { type ComponentProps, Dynamic, type JSX } from "@solidjs/web"
import { type Accessor, createContext, createMemo, For, omit, Show, useContext, untrack } from "solid-js"
import { createSlotRecipeContext } from "@isbatak/solid-ui/jsx"
import { jsonTreeView } from "@isbatak/panda-ds/recipes"

import { pick } from "../../pick"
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

export type UseJsonTreeViewProps = Omit<Partial<treeView.Props>, "collection"> & JsonTreeViewDataProps

export type UseJsonTreeViewReturn = ReturnType<typeof TreeView.useMachine> & { options: Accessor<JsonTreeViewOptions> }

const OptionsContext = createContext<Accessor<JsonTreeViewOptions>>(() => ({}))

const scope = { "data-scope": "json-tree-view" }

const optionKeys = [
  "quotesOnKeys",
  "maxPreviewItems",
  "collapseStringsAfterLength",
  "groupArraysAfterLength",
  "showNonenumerable",
] as const satisfies readonly (keyof JsonTreeViewOptions)[]

export function useJsonTreeView(props: MaybeAccessor<UseJsonTreeViewProps>): UseJsonTreeViewReturn {
  const own = () => (typeof props === "function" ? props() : props)
  const collection = createMemo(() =>
    treeView.collection<JsonNode>({ nodeToValue, nodeToString, rootNode: getRootNode(own().data) }),
  )
  const defaultExpandedValue = createMemo(() => {
    const values: string[] = []
    const depth = own().defaultExpandedDepth ?? 1
    collection().visit({
      onEnter(node, indexPath) {
        if (indexPath.length === 0) return
        if (collection().isBranchNode(node) && indexPath.length <= depth) values.push(collection().getNodeValue(node))
      },
    })
    return values
  })
  const options = createMemo(
    () =>
      Object.fromEntries(
        Object.entries({ ...pick(own(), optionKeys) }).filter(([, value]) => value !== undefined),
      ) as JsonTreeViewOptions,
  )
  const tree = TreeView.useMachine(() => ({
    defaultExpandedValue: defaultExpandedValue(),
    typeahead: false,
    ...pick(own(), treeView.props as readonly (keyof UseJsonTreeViewProps)[]),
    collection: collection() as unknown as treeView.Props["collection"],
  }))
  return { ...tree, options }
}

type TreeRootProviderProps = ComponentProps<typeof TreeView.RootProvider>

function JsonTreeRootProvider(props: Omit<TreeRootProviderProps, "value"> & { value: UseJsonTreeViewReturn }) {
  return (
    <OptionsContext value={() => props.value.options()}>
      <TreeView.RootProvider {...scope} {...props} value={untrack(() => props.value)} />
    </OptionsContext>
  )
}

type JsonTreeRootProps = Omit<TreeRootProviderProps, keyof UseJsonTreeViewProps | "value"> & UseJsonTreeViewProps

function JsonTreeRoot(props: JsonTreeRootProps) {
  const tree = useJsonTreeView(() => props)
  const rest = omit(
    props,
    "data",
    "defaultExpandedDepth",
    ...optionKeys,
    ...(treeView.props as (keyof JsonTreeRootProps)[]),
  )
  return <JsonTreeRootProvider {...(rest as Omit<TreeRootProviderProps, "value">)} value={tree} />
}

function KeyNode(props: { node: JsonNode }) {
  const options = useContext(OptionsContext)
  const key = () => keyPathToKey(props.node.keyPath)
  return (
    <>
      <span data-kind="key" data-non-enumerable={props.node.isNonEnumerable ? "" : undefined}>
        {options().quotesOnKeys ? `"${key()}"` : key()}
      </span>
      <span data-kind="colon">: </span>
    </>
  )
}

type RenderValue = (node: JsonNodeHastElement) => JSX.Element

function ValueNode(props: { node: JsonNodeHastElement; renderValue?: RenderValue | undefined }) {
  const element = () => (props.node.type === "text" ? undefined : props.node)
  const text = () => (props.node.type === "text" ? (props.renderValue?.(props.node) ?? props.node.value) : undefined)
  return (
    <Show when={element()} fallback={text()}>
      {(element) => (
        <Dynamic
          component={element().tagName as "span"}
          data-root={element().properties.root ? "" : undefined}
          data-type={element().properties.nodeType}
          data-kind={element().properties.kind}
        >
          <For each={element().children}>{(child) => <ValueNode node={child} renderValue={props.renderValue} />}</For>
        </Dynamic>
      )}
    </Show>
  )
}

interface NodeRenderProps {
  /** Renders the icon that rotates when a branch opens. */
  arrow?: (() => JSX.Element) | undefined
  /** A line down each open branch: `true` for the default one, or a function that renders it. */
  indentGuide?: boolean | (() => JSX.Element) | undefined
  /** Renders a value. Return `undefined` to keep the default. */
  renderValue?: RenderValue | undefined
}

function TreeNodeRow(props: NodeRenderProps & { node: JsonNode; indexPath: number[] }) {
  const options = useContext(OptionsContext)
  const { api } = TreeView.useContext()!
  const isBranch = () => api().collection.isBranchNode(props.node as unknown as TreeNode)
  const value = createMemo(() => jsonNodeToElement(props.node, options()))
  const indentGuide = () => {
    const { indentGuide } = props
    return typeof indentGuide === "function" ? indentGuide() : indentGuide ? <TreeView.IndentGuide /> : null
  }
  const row = () => (
    <TreeView.Node
      {...scope}
      aria-label={getAccessibleDescription(props.node)}
      data-line={props.indexPath.reduce((sum, index) => sum + index, 1)}
      style={{ "--line-length": props.indexPath.length - 1 }}
    >
      <TreeView.Cell {...scope}>
        <Show when={isBranch() && props.arrow}>
          <TreeView.NodeIndicator {...scope} type="expanded">
            {props.arrow?.()}
          </TreeView.NodeIndicator>
        </Show>
        <TreeView.NodeText {...scope}>
          <Show when={keyPathToKey(props.node.keyPath, { excludeRoot: true })}>
            <KeyNode node={props.node} />
          </Show>
          <ValueNode node={value()} renderValue={props.renderValue} />
        </TreeView.NodeText>
      </TreeView.Cell>
    </TreeView.Node>
  )
  return (
    <TreeView.NodeProvider node={props.node as unknown as TreeNode} indexPath={props.indexPath}>
      <Show when={isBranch()} fallback={row()}>
        <TreeView.NodeGroup {...scope}>
          {row()}
          <TreeView.NodeGroupContent {...scope}>
            {indentGuide()}
            <For each={props.node.children}>
              {(child, index) => (
                <TreeNodeRow
                  arrow={props.arrow}
                  indentGuide={props.indentGuide}
                  renderValue={props.renderValue}
                  node={child}
                  indexPath={[...props.indexPath, index()]}
                />
              )}
            </For>
          </TreeView.NodeGroupContent>
        </TreeView.NodeGroup>
      </Show>
    </TreeView.NodeProvider>
  )
}

function JsonTree(props: ComponentProps<typeof TreeView.Tree> & NodeRenderProps) {
  const { api } = TreeView.useContext()!
  const rest = omit(props, "arrow", "indentGuide", "renderValue")
  const nodes = () => api().collection.getNodeChildren(api().collection.rootNode) as unknown as JsonNode[]
  return (
    <TreeView.Tree {...scope} {...rest}>
      <For each={nodes()}>
        {(node, index) => (
          <TreeNodeRow
            arrow={props.arrow}
            indentGuide={props.indentGuide}
            renderValue={props.renderValue}
            node={node}
            indexPath={[index()]}
          />
        )}
      </For>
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

export function JsonTreeViewTree(props: JsonTreeViewTreeProps) {
  return <StyledJsonTreeViewTree arrow={() => <Icon name="chevron-right" />} {...props} />
}
