import type * as machine from "@zag-js/tree-view"
import type { TreeNode } from "@zag-js/tree-view"
import { type Component, type PropType, type SlotsType, type VNodeChild, defineComponent, h } from "vue"
import type { ComponentProps } from "vue-component-type-helpers"
import { createSlotRecipeContext } from "@isbatak/vue-ui/jsx"
import { treeView } from "@isbatak/panda-ds/recipes"
import { Icon } from "../icon"
import { TreeView } from "./tree-view-parts"

const { withProvider, withContext } = createSlotRecipeContext(treeView)

export const TreeViewRoot = withProvider(TreeView.Root, "root")
export type TreeViewRootProps = ComponentProps<typeof TreeViewRoot>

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
  type?: machine.NodeIndicatorType
}

export const TreeViewNodeIndicator = defineComponent({
  name: "TreeViewNodeIndicator",
  inheritAttrs: false,
  props: {
    type: {
      type: String as PropType<machine.NodeIndicatorType>,
      default: "expanded",
    },
  },
  setup(props, { attrs, slots }) {
    return () =>
      h(StyledTreeViewNodeIndicator as Component, { ...attrs, type: props.type }, () =>
        slots.default ? slots.default() : props.type === "expanded" ? h(Icon, { name: "chevron-right" }) : null,
      )
  },
}) as unknown as Component<TreeViewNodeIndicatorProps>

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

export const useTreeView = TreeView.useMachine
export const useTreeViewContext = TreeView.useContext
export const useTreeViewNodeContext = TreeView.useNodeProviderContext
export type UseTreeViewProps = NonNullable<Parameters<typeof useTreeView>[0]>
export type UseTreeViewReturn = ReturnType<typeof useTreeView>

export interface TreeViewNodeRenderProps<T extends TreeNode = TreeNode> {
  node: T
  indexPath: number[]
  nodeState: machine.NodeState
}

export interface TreeViewNodesProps {
  nodeGroupProps?: TreeViewNodeGroupProps
  nodeGroupContentProps?: TreeViewNodeGroupContentProps
}

export const TreeViewNodes = defineComponent({
  name: "TreeViewNodes",
  props: {
    nodeGroupProps: Object as PropType<TreeViewNodeGroupProps>,
    nodeGroupContentProps: Object as PropType<TreeViewNodeGroupContentProps>,
  },
  slots: Object as SlotsType<{
    default: TreeViewNodeRenderProps
    indentGuide?: Record<string, never>
  }>,
  setup(props, { slots }) {
    const { api } = TreeView.useContext()!

    const renderNode = (node: TreeNode, indexPath: number[]): VNodeChild =>
      h(TreeView.NodeProvider as Component, { key: indexPath.join("."), node, indexPath }, () => {
        const nodeState = api.value.getNodeState({ node, indexPath })
        const row = slots.default({ node, indexPath, nodeState })
        if (!nodeState.isBranch) return row
        return h(TreeViewNodeGroup as Component, props.nodeGroupProps ?? {}, () => [
          row,
          h(TreeViewNodeGroupContent as Component, props.nodeGroupContentProps ?? {}, () => [
            slots.indentGuide?.({}),
            api.value.collection.getNodeChildren(node).map((child, index) => renderNode(child, [...indexPath, index])),
          ]),
        ])
      })

    return () =>
      api.value.collection
        .getNodeChildren(api.value.collection.rootNode)
        .map((node, index) => renderNode(node, [index]))
  },
})
