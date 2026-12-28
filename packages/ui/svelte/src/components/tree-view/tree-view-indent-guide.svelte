<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { TreeView } from "./tree-view-parts"

  export type TreeViewIndentGuideProps = ComponentProps<typeof TreeView.IndentGuide> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useTreeViewStyles } from "./tree-view-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: TreeViewIndentGuideProps = $props()
  const styles = useTreeViewStyles()
</script>

<TreeView.IndentGuide
  bind:ref
  {...props}
  data-slot="indentGuide"
  class={[!unstyled && styles().indentGuide, className]}
/>
