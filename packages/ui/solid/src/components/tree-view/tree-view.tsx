import type * as machine from "@zag-js/tree-view"
import type { TreeNode } from "@zag-js/tree-view"
import type { ComponentProps, JSX } from "@solidjs/web"
import { type Accessor, For, omit, Show, children, createMemo } from "solid-js"
import { createSlotRecipeContext } from "@isbatak/solid-ui/jsx"
import { treeView } from "@isbatak/panda-ds/recipes"

import { Icon } from "../icon/icon"
import { TreeView } from "./tree-view-parts"

const { withProvider, withContext } = createSlotRecipeContext(treeView)

const StyledTreeViewRoot = withProvider(TreeView.Root, "root")

type TreeViewOwnProps<T extends TreeNode> = Omit<machine.Props<T>, "id"> & { id?: string | undefined }

export type TreeViewRootProps<T extends TreeNode = TreeNode> = Omit<
  ComponentProps<typeof StyledTreeViewRoot>,
  keyof machine.Props<T>
> &
  TreeViewOwnProps<T>

export const TreeViewRoot = StyledTreeViewRoot as <T extends TreeNode>(props: TreeViewRootProps<T>) => JSX.Element

export const TreeViewRootProvider = withProvider(TreeView.RootProvider, "root")

export type TreeViewRootProviderProps = ComponentProps<typeof TreeViewRootProvider>

export const TreeViewLabel = withContext(TreeView.Label, "label")
export type TreeViewLabelProps = ComponentProps<typeof TreeViewLabel>

export const TreeViewTree = withContext(TreeView.Tree, "tree")
export type TreeViewTreeProps = ComponentProps<typeof TreeViewTree>

export const TreeViewNode = withContext(TreeView.Node, "node")
export type TreeViewNodeProps = ComponentProps<typeof TreeViewNode>

export const TreeViewNodeGroup = withContext(TreeView.NodeGroup, "nodeGroup")
export type TreeViewNodeGroupProps = ComponentProps<typeof TreeViewNodeGroup>

export const TreeViewNodeGroupContent = withContext(TreeView.NodeGroupContent, "nodeGroupContent")
export type TreeViewNodeGroupContentProps = ComponentProps<typeof TreeViewNodeGroupContent>

export const TreeViewNodeExpandTrigger = withContext(TreeView.NodeExpandTrigger, "nodeExpandTrigger")
export type TreeViewNodeExpandTriggerProps = ComponentProps<typeof TreeViewNodeExpandTrigger>

const StyledTreeViewNodeIndicator = withContext(TreeView.NodeIndicator, "nodeIndicator")

export type TreeViewNodeIndicatorProps = Omit<ComponentProps<typeof StyledTreeViewNodeIndicator>, "type"> & {
  /**
   * What the indicator reflects. `expanded` shows a chevron that rotates when the branch is open.
   * @default "expanded"
   */
  type?: machine.NodeIndicatorType
}

export function TreeViewNodeIndicator(props: TreeViewNodeIndicatorProps) {
  const rest = omit(props, "type", "children")
  const type = () => props.type ?? "expanded"
  const content = children(() => props.children)
  return (
    <StyledTreeViewNodeIndicator type={type()} {...rest}>
      <Show
        when={content()}
        fallback={
          <Show when={type() === "expanded"}>
            <Icon name="chevron-right" />
          </Show>
        }
      >
        {content()}
      </Show>
    </StyledTreeViewNodeIndicator>
  )
}

export const TreeViewNodeText = withContext(TreeView.NodeText, "nodeText")
export type TreeViewNodeTextProps = ComponentProps<typeof TreeViewNodeText>

export const TreeViewNodeCheckbox = withContext(TreeView.NodeCheckbox, "nodeCheckbox")
export type TreeViewNodeCheckboxProps = ComponentProps<typeof TreeViewNodeCheckbox>

export const TreeViewNodeRenameInput = withContext(TreeView.NodeRenameInput, "nodeRenameInput")
export type TreeViewNodeRenameInputProps = ComponentProps<typeof TreeViewNodeRenameInput>

export const TreeViewIndentGuide = withContext(TreeView.IndentGuide, "indentGuide")
export type TreeViewIndentGuideProps = ComponentProps<typeof TreeViewIndentGuide>

export const TreeViewCell = withContext(TreeView.Cell, "cell")
export type TreeViewCellProps = ComponentProps<typeof TreeViewCell>

export const TreeViewNodeProvider = TreeView.NodeProvider
export type TreeViewNodeProviderProps = ComponentProps<typeof TreeViewNodeProvider>

export const TreeViewNodeContext = TreeView.NodeProviderContext
export type TreeViewNodeContextProps = ComponentProps<typeof TreeViewNodeContext>

export const TreeViewContext = TreeView.Context
export type TreeViewContextProps = ComponentProps<typeof TreeViewContext>

export const useTreeView = TreeView.useMachine as <T extends TreeNode>(props: TreeViewOwnProps<T>) => UseTreeViewReturn
export const useTreeViewContext = TreeView.useContext
export const useTreeViewNodeContext = TreeView.useNodeProviderContext
export type UseTreeViewProps<T extends TreeNode = TreeNode> = TreeViewOwnProps<T>
export type UseTreeViewReturn = ReturnType<typeof TreeView.useMachine>

export interface TreeViewNodeRenderProps<T extends TreeNode = TreeNode> {
  node: T
  indexPath: number[]
  nodeState: Accessor<machine.NodeState>
}

export interface TreeViewNodesProps<T extends TreeNode = TreeNode> {
  /**
   * Renders a node's row. Branch rows are wrapped in a `NodeGroup` with their children in a `NodeGroupContent`.
   */
  render: (props: TreeViewNodeRenderProps<T>) => JSX.Element
  /**
   * Rendered at the start of every `NodeGroupContent`, usually a `TreeView.IndentGuide`.
   */
  indentGuide?: () => JSX.Element
  /**
   * Props passed to every `NodeGroup`.
   */
  nodeGroupProps?: TreeViewNodeGroupProps
  /**
   * Props passed to every `NodeGroupContent`.
   */
  nodeGroupContentProps?: TreeViewNodeGroupContentProps
}

export function TreeViewNodes<T extends TreeNode = TreeNode>(props: TreeViewNodesProps<T>) {
  const { api } = useTreeViewContext()!

  const renderNodes = (parent: () => TreeNode, parentPath: () => number[]) => (
    <For each={api().collection.getNodeChildren(parent())}>
      {(node, index) => {
        const indexPath = createMemo(() => [...parentPath(), index()])
        return (
          <TreeViewNodeProvider node={node} indexPath={indexPath()}>
            <TreeViewNodeContext>
              {(nodeState) => {
                const row = () =>
                  props.render({
                    node: node as T,
                    get indexPath() {
                      return indexPath()
                    },
                    nodeState,
                  })
                return (
                  <Show when={nodeState().isBranch} fallback={row()}>
                    <TreeViewNodeGroup {...props.nodeGroupProps}>
                      {row()}
                      <TreeViewNodeGroupContent {...props.nodeGroupContentProps}>
                        {props.indentGuide?.()}
                        {renderNodes(() => node, indexPath)}
                      </TreeViewNodeGroupContent>
                    </TreeViewNodeGroup>
                  </Show>
                )
              }}
            </TreeViewNodeContext>
          </TreeViewNodeProvider>
        )
      }}
    </For>
  )

  return renderNodes(
    () => api().collection.rootNode,
    () => [],
  )
}
