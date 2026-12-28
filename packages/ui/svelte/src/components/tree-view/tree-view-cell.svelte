<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { TreeView } from "./tree-view-parts"

  export type TreeViewCellProps = ComponentProps<typeof TreeView.Cell> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useTreeViewStyles } from "./tree-view-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: TreeViewCellProps = $props()
  const styles = useTreeViewStyles()
</script>

<TreeView.Cell bind:ref {...props} data-slot="cell" class={[!unstyled && styles().cell, className]} />
