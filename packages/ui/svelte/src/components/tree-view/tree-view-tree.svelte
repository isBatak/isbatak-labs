<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { TreeView } from "./tree-view-parts"

  export type TreeViewTreeProps = ComponentProps<typeof TreeView.Tree> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useTreeViewStyles } from "./tree-view-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: TreeViewTreeProps = $props()
  const styles = useTreeViewStyles()
</script>

<TreeView.Tree bind:ref {...props} data-slot="tree" class={[!unstyled && styles().tree, className]} />
