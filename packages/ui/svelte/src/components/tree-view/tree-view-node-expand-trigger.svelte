<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { TreeView } from "./tree-view-parts"

  export type TreeViewNodeExpandTriggerProps = ComponentProps<typeof TreeView.NodeExpandTrigger> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useTreeViewStyles } from "./tree-view-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: TreeViewNodeExpandTriggerProps = $props()
  const styles = useTreeViewStyles()
</script>

<TreeView.NodeExpandTrigger
  bind:ref
  {...props}
  data-slot="nodeExpandTrigger"
  class={[!unstyled && styles().nodeExpandTrigger, className]}
/>
