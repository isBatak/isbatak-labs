<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { TreeView } from "./tree-view-parts"

  export type TreeViewNodeRenameInputProps = ComponentProps<typeof TreeView.NodeRenameInput> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useTreeViewStyles } from "./tree-view-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: TreeViewNodeRenameInputProps = $props()
  const styles = useTreeViewStyles()
</script>

<TreeView.NodeRenameInput
  bind:ref
  {...props}
  data-slot="nodeRenameInput"
  class={[!unstyled && styles().nodeRenameInput, className]}
/>
