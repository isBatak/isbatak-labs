<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { TreeView } from "./tree-view-parts"

  export type TreeViewNodeProps = ComponentProps<typeof TreeView.Node> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useTreeViewStyles } from "./tree-view-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: TreeViewNodeProps = $props()
  const styles = useTreeViewStyles()
</script>

<TreeView.Node bind:ref {...props} data-slot="node" class={[!unstyled && styles().node, className]} />
