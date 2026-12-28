<script module lang="ts">
  import type { JsonNode, JsonNodeHastElement } from "@zag-js/utils/json-tree"
  import type { Snippet } from "svelte"

  export interface JsonTreeViewNodeSnippets {
    /** The icon in front of a branch. */
    arrow?: Snippet | undefined
    /** `true` for a line at every level, or a snippet to draw it yourself. */
    indentGuide?: boolean | Snippet | undefined
    /** Renders the text of a value. */
    renderValue?: Snippet<[JsonNodeHastElement]> | undefined
  }

  interface JsonTreeViewNodeProps extends JsonTreeViewNodeSnippets {
    node: JsonNode
    indexPath: number[]
  }

  const scope = { "data-scope": "json-tree-view" }
</script>

<script lang="ts">
  import { getAccessibleDescription, jsonNodeToElement, keyPathToKey } from "@zag-js/utils/json-tree"
  import { Icon } from "../icon"
  import { TreeView } from "../tree-view/tree-view-parts"
  import JsonTreeViewNode from "./json-tree-view-node.svelte"
  import { useJsonTreeViewOptions } from "./json-tree-view-options"
  import JsonTreeViewValue from "./json-tree-view-value.svelte"

  let { node, indexPath, arrow, indentGuide, renderValue }: JsonTreeViewNodeProps = $props()
  const tree = TreeView.useContext()!
  const options = useJsonTreeViewOptions()

  const treeNode = $derived(node as unknown as Parameters<typeof tree.api.collection.isBranchNode>[0])
  const isBranch = $derived(tree.api.collection.isBranchNode(treeNode))
  const key = $derived(keyPathToKey(node.keyPath))
</script>

{#snippet row()}
  <TreeView.Node
    {...scope}
    aria-label={getAccessibleDescription(node)}
    data-line={indexPath.reduce((sum, index) => sum + index, 1)}
    style="--line-length: {indexPath.length - 1}"
  >
    <TreeView.Cell {...scope}>
      {#if isBranch}
        <TreeView.NodeIndicator {...scope} type="expanded">
          {#if arrow}{@render arrow()}{:else}<Icon name="chevron-right" />{/if}
        </TreeView.NodeIndicator>
      {/if}
      <TreeView.NodeText {...scope}>
        {#if keyPathToKey(node.keyPath, { excludeRoot: true })}
          <span data-kind="key" data-non-enumerable={node.isNonEnumerable ? "" : undefined}>
            {options().quotesOnKeys ? `"${key}"` : key}
          </span>
          <span data-kind="colon">:</span>
        {/if}
        <JsonTreeViewValue node={jsonNodeToElement(node, options())} {renderValue} />
      </TreeView.NodeText>
    </TreeView.Cell>
  </TreeView.Node>
{/snippet}

<TreeView.NodeProvider node={treeNode} {indexPath}>
  {#if isBranch}
    <TreeView.NodeGroup {...scope}>
      {@render row()}
      <TreeView.NodeGroupContent {...scope}>
        {#if typeof indentGuide === "function"}
          {@render indentGuide()}
        {:else if indentGuide}
          <TreeView.IndentGuide />
        {/if}
        {#each node.children ?? [] as child, index (index)}
          <JsonTreeViewNode node={child} indexPath={[...indexPath, index]} {arrow} {indentGuide} {renderValue} />
        {/each}
      </TreeView.NodeGroupContent>
    </TreeView.NodeGroup>
  {:else}
    {@render row()}
  {/if}
</TreeView.NodeProvider>
