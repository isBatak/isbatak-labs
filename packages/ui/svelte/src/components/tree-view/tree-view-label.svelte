<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { TreeView } from "./tree-view-parts"

  export type TreeViewLabelProps = ComponentProps<typeof TreeView.Label> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useTreeViewStyles } from "./tree-view-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: TreeViewLabelProps = $props()
  const styles = useTreeViewStyles()
</script>

<TreeView.Label bind:ref {...props} data-slot="label" class={[!unstyled && styles().label, className]} />
