<script module lang="ts">
  import { gridList, type GridListVariantProps } from "@isbatak/panda-ds/recipes"
  import type { CollectionItem } from "@zag-js/collection"
  import type * as machine from "@zag-js/gridlist"
  import type { ComponentProps } from "svelte"
  import type { WithCollectionProps } from "../collection/collection-types"
  import { GridList } from "./grid-list-parts"

  export type GridListRootProps<T extends CollectionItem = CollectionItem> = WithCollectionProps<
    ComponentProps<typeof GridList.Root>,
    machine.Props<T>
  > &
    GridListVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts" generics="T extends CollectionItem = CollectionItem">
  import { attachments } from "../../utils/attachments"
  import { provideGridListStyles } from "./grid-list-styles"

  let {
    ref = $bindable(null),
    value = $bindable(),
    focusedValue = $bindable(),
    unstyled,
    class: className,
    ...props
  }: GridListRootProps<T> = $props()
  const [variantProps, localProps] = $derived(gridList.splitVariantProps(props))
  const styles = $derived(gridList(variantProps))
  provideGridListStyles(() => styles)
</script>

<GridList.Root
  bind:ref
  bind:value
  bind:focusedValue
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
