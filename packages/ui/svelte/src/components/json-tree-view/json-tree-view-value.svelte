<script lang="ts">
  import type { JsonNodeHastElement } from "@zag-js/utils/json-tree"
  import type { Snippet } from "svelte"
  import JsonTreeViewValue from "./json-tree-view-value.svelte"

  interface JsonTreeViewValueProps {
    node: JsonNodeHastElement
    renderValue?: Snippet<[JsonNodeHastElement]> | undefined
  }

  let { node, renderValue }: JsonTreeViewValueProps = $props()
</script>

{#if node.type === "text"}
  {#if renderValue}{@render renderValue(node)}{:else}{node.value}{/if}
{:else}
  <svelte:element
    this={node.tagName}
    data-root={node.properties.root ? "" : undefined}
    data-type={node.properties.nodeType}
    data-kind={node.properties.kind}
  >
    {#each node.children as child, index (index)}
      <JsonTreeViewValue node={child} {renderValue} />
    {/each}
  </svelte:element>
{/if}
