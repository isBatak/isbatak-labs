<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { TreeView } from "../tree-view/tree-view-parts"
  import type { JsonTreeViewNodeSnippets } from "./json-tree-view-node.svelte"

  export type JsonTreeViewTreeProps = ComponentProps<typeof TreeView.Tree> &
    JsonTreeViewNodeSnippets & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import type { JsonNode } from "@zag-js/utils/json-tree"
  import JsonTreeViewNode from "./json-tree-view-node.svelte"
  import { useJsonTreeViewStyles } from "./json-tree-view-styles"

  let {
    ref = $bindable(null),
    arrow,
    indentGuide,
    renderValue,
    unstyled,
    class: className,
    ...props
  }: JsonTreeViewTreeProps = $props()
  const styles = useJsonTreeViewStyles()
  const tree = TreeView.useContext()!
  const nodes = $derived(
    tree.api.collection.getNodeChildren(tree.api.collection.rootNode) as unknown as JsonNode[],
  )
</script>

<TreeView.Tree
  data-scope="json-tree-view"
  bind:ref
  {...props}
  data-slot="tree"
  class={[!unstyled && styles().tree, className]}
>
  {#each nodes as node, index (index)}
    <JsonTreeViewNode {node} indexPath={[index]} {arrow} {indentGuide} {renderValue} />
  {/each}
</TreeView.Tree>
