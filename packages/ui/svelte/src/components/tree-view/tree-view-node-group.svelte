<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { TreeView } from "./tree-view-parts"

  export type TreeViewNodeGroupProps = ComponentProps<typeof TreeView.NodeGroup> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useTreeViewStyles } from "./tree-view-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: TreeViewNodeGroupProps = $props()
  const styles = useTreeViewStyles()
</script>

<TreeView.NodeGroup bind:ref {...props} data-slot="nodeGroup" class={[!unstyled && styles().nodeGroup, className]} />
