<script module lang="ts">
  import type { NodeState, TreeNode } from "@zag-js/tree-view"
  import type { Snippet } from "svelte"
  import type { TreeViewNodeGroupProps } from "./tree-view-node-group.svelte"
  import type { TreeViewNodeGroupContentProps } from "./tree-view-node-group-content.svelte"

  export interface TreeViewNodeRenderProps<T extends TreeNode = TreeNode> {
    node: T
    indexPath: number[]
    nodeState: NodeState
  }

  export interface TreeViewNodesProps<T extends TreeNode = TreeNode> {
    /**
     * Renders a node's row. Branch rows are wrapped in a `NodeGroup` with their children in a `NodeGroupContent`.
     */
    render: Snippet<[TreeViewNodeRenderProps<T>]>
    /**
     * Rendered at the start of every `NodeGroupContent`, usually a `TreeView.IndentGuide`.
     */
    indentGuide?: Snippet
    /**
     * Props passed to every `NodeGroup`.
     */
    nodeGroupProps?: TreeViewNodeGroupProps
    /**
     * Props passed to every `NodeGroupContent`.
     */
    nodeGroupContentProps?: TreeViewNodeGroupContentProps
  }
</script>

<script lang="ts" generics="T extends TreeNode = TreeNode">
  import { TreeView } from "./tree-view-parts"
  import TreeViewNodeGroup from "./tree-view-node-group.svelte"
  import TreeViewNodeGroupContent from "./tree-view-node-group-content.svelte"

  let { render, indentGuide, nodeGroupProps, nodeGroupContentProps }: TreeViewNodesProps<T> = $props()
  const tree = TreeView.useContext()!
</script>

{#snippet renderNode(node: T, indexPath: number[])}
  <TreeView.NodeProvider {node} {indexPath}>
    {@const nodeState = tree.api.getNodeState({ node, indexPath })}
    {#if nodeState.isBranch}
      <TreeViewNodeGroup {...nodeGroupProps}>
        {@render render({ node, indexPath, nodeState })}
        <TreeViewNodeGroupContent {...nodeGroupContentProps}>
          {@render indentGuide?.()}
          {#each tree.api.collection.getNodeChildren(node) as child, index (index)}
            {@render renderNode(child as T, [...indexPath, index])}
          {/each}
        </TreeViewNodeGroupContent>
      </TreeViewNodeGroup>
    {:else}
      {@render render({ node, indexPath, nodeState })}
    {/if}
  </TreeView.NodeProvider>
{/snippet}

{#each tree.api.collection.getNodeChildren(tree.api.collection.rootNode) as node, index (index)}
  {@render renderNode(node as T, [index])}
{/each}
