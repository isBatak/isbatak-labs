<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { TreeView } from "./tree-view-parts"

  export type TreeViewNodeCheckboxProps = ComponentProps<typeof TreeView.NodeCheckbox> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useTreeViewStyles } from "./tree-view-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: TreeViewNodeCheckboxProps = $props()
  const styles = useTreeViewStyles()
</script>

<TreeView.NodeCheckbox
  bind:ref
  {...props}
  data-slot="nodeCheckbox"
  class={[!unstyled && styles().nodeCheckbox, className]}
/>
