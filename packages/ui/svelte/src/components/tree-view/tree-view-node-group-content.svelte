<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { TreeView } from "./tree-view-parts"

  export type TreeViewNodeGroupContentProps = ComponentProps<typeof TreeView.NodeGroupContent> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useTreeViewStyles } from "./tree-view-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: TreeViewNodeGroupContentProps = $props()
  const styles = useTreeViewStyles()
</script>

<TreeView.NodeGroupContent
  bind:ref
  {...props}
  data-slot="nodeGroupContent"
  class={[!unstyled && styles().nodeGroupContent, className]}
/>
