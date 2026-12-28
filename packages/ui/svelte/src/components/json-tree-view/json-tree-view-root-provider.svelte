<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { jsonTreeView, type JsonTreeViewVariantProps } from "@isbatak/panda-ds/recipes"
  import type { TreeView } from "../tree-view/tree-view-parts"
  import type { UseJsonTreeViewReturn } from "./use-json-tree-view.svelte"

  export type JsonTreeViewRootProviderProps = Omit<ComponentProps<typeof TreeView.RootProvider>, "value"> &
    JsonTreeViewVariantProps & { value: UseJsonTreeViewReturn; unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { TreeView as Tree } from "../tree-view/tree-view-parts"
  import { provideJsonTreeViewOptions } from "./json-tree-view-options"
  import { provideJsonTreeViewStyles } from "./json-tree-view-styles"
  import { attachments } from "../../utils/attachments"

  let {
    ref = $bindable(null),
    value,
    unstyled,
    class: className,
    ...props
  }: JsonTreeViewRootProviderProps = $props()
  const [variantProps, localProps] = $derived(jsonTreeView.splitVariantProps(props))
  const styles = $derived(jsonTreeView(variantProps))
  provideJsonTreeViewStyles(() => styles)
  provideJsonTreeViewOptions(() => value.options)
</script>

<Tree.RootProvider
  data-scope="json-tree-view"
  bind:ref
  {value}
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
