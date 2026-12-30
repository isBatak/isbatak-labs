<script module lang="ts">
  import { scrollPicker, type ScrollPickerVariantProps } from "@isbatak/panda-ds/recipes"
  import type { CollectionItem } from "@zag-js/collection"
  import type * as machine from "@zag-js/scroll-picker"
  import type { ComponentProps } from "svelte"
  import type { WithCollectionProps } from "../collection/collection-types"
  import { ScrollPicker } from "./scroll-picker-parts"

  export type ScrollPickerRootProps<T extends CollectionItem = CollectionItem> = WithCollectionProps<
    ComponentProps<typeof ScrollPicker.Root>,
    machine.Props<T>
  > &
    ScrollPickerVariantProps & { unstyled?: boolean | undefined }

  const itemHeights = { sm: 32, md: 36, lg: 48 }

  const itemHeightOf = (size: unknown) => itemHeights[size as keyof typeof itemHeights] ?? itemHeights.md
</script>

<script lang="ts" generics="T extends CollectionItem = CollectionItem">
  import { attachments } from "../../utils/attachments"
  import { provideScrollPickerStyles } from "./scroll-picker-styles"

  let {
    ref = $bindable(null),
    value = $bindable(),
    itemHeight,
    unstyled,
    class: className,
    ...props
  }: ScrollPickerRootProps<T> = $props()
  const [variantProps, localProps] = $derived(scrollPicker.splitVariantProps(props))
  const styles = $derived(scrollPicker(variantProps))
  provideScrollPickerStyles(() => styles)
</script>

<ScrollPicker.Root
  bind:ref
  bind:value
  {...localProps}
  {...attachments(props)}
  itemHeight={itemHeight ?? itemHeightOf(variantProps.size)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
