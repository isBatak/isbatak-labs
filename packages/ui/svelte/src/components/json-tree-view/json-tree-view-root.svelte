<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { jsonTreeView, type JsonTreeViewVariantProps } from "@isbatak/panda-ds/recipes"
  import type { TreeView } from "../tree-view/tree-view-parts"
  import type { JsonTreeViewDataProps } from "./use-json-tree-view.svelte"

  export type JsonTreeViewRootProps = Omit<ComponentProps<typeof TreeView.Root>, "collection"> &
    JsonTreeViewDataProps &
    JsonTreeViewVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { TreeView as Tree } from "../tree-view/tree-view-parts"
  import { provideJsonTreeViewOptions } from "./json-tree-view-options"
  import { provideJsonTreeViewStyles } from "./json-tree-view-styles"
  import { useJsonTree } from "./use-json-tree-view.svelte"
  import { attachments } from "../../utils/attachments"

  let {
    ref = $bindable(null),
    expandedValue = $bindable(),
    selectedValue = $bindable(),
    focusedValue = $bindable(),
    checkedValue = $bindable(),
    data,
    defaultExpandedDepth,
    quotesOnKeys,
    maxPreviewItems,
    collapseStringsAfterLength,
    groupArraysAfterLength,
    showNonenumerable,
    unstyled,
    class: className,
    ...props
  }: JsonTreeViewRootProps = $props()
  const [variantProps, localProps] = $derived(jsonTreeView.splitVariantProps(props))
  const styles = $derived(jsonTreeView(variantProps))
  provideJsonTreeViewStyles(() => styles)

  const tree = useJsonTree(() => ({
    data,
    defaultExpandedDepth,
    quotesOnKeys,
    maxPreviewItems,
    collapseStringsAfterLength,
    groupArraysAfterLength,
    showNonenumerable,
  }))
  provideJsonTreeViewOptions(() => tree.options)
</script>

<Tree.Root
  data-scope="json-tree-view"
  bind:ref
  bind:expandedValue
  bind:selectedValue
  bind:focusedValue
  bind:checkedValue
  {...tree.treeProps}
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
