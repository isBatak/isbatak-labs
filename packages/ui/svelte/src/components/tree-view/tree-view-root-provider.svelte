<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { TreeView } from "./tree-view-parts"
  import { treeView, type TreeViewVariantProps } from "@isbatak/panda-ds/recipes"

  export type TreeViewRootProviderProps = ComponentProps<typeof TreeView.RootProvider> &
    TreeViewVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { provideTreeViewStyles } from "./tree-view-styles"
  import { attachments } from "../../utils/attachments"

  let { ref = $bindable(null), unstyled, class: className, ...props }: TreeViewRootProviderProps = $props()
  const [variantProps, localProps] = $derived(treeView.splitVariantProps(props))
  const styles = $derived(treeView(variantProps))
  provideTreeViewStyles(() => styles)
</script>

<TreeView.RootProvider
  bind:ref
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
