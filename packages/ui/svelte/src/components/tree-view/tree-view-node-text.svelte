<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { TreeView } from "./tree-view-parts"

  export type TreeViewNodeTextProps = ComponentProps<typeof TreeView.NodeText> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useTreeViewStyles } from "./tree-view-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: TreeViewNodeTextProps = $props()
  const styles = useTreeViewStyles()
</script>

<TreeView.NodeText bind:ref {...props} data-slot="nodeText" class={[!unstyled && styles().nodeText, className]} />
