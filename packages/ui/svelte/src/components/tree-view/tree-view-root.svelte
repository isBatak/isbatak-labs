<script module lang="ts">
  import type { Props, TreeNode } from "@zag-js/tree-view"
  import type { ComponentProps } from "svelte"
  import { TreeView } from "./tree-view-parts"
  import { treeView, type TreeViewVariantProps } from "@isbatak/panda-ds/recipes"

  export type TreeViewRootProps<T extends TreeNode = TreeNode> = Omit<
    ComponentProps<typeof TreeView.Root>,
    keyof Props
  > &
    Partial<Props<T>> &
    TreeViewVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts" generics="T extends TreeNode = TreeNode">
  import { provideTreeViewStyles } from "./tree-view-styles"
  import { attachments } from "../../utils/attachments"

  let {
    ref = $bindable(null),
    expandedValue = $bindable(),
    selectedValue = $bindable(),
    focusedValue = $bindable(),
    checkedValue = $bindable(),
    unstyled,
    class: className,
    ...props
  }: TreeViewRootProps<T> = $props()
  const [variantProps, localProps] = $derived(treeView.splitVariantProps(props))
  const styles = $derived(treeView(variantProps))
  provideTreeViewStyles(() => styles)
</script>

<TreeView.Root
  bind:ref
  bind:expandedValue
  bind:selectedValue
  bind:focusedValue
  bind:checkedValue
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
