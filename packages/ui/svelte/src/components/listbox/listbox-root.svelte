<script module lang="ts">
  import { listbox, type ListboxVariantProps } from "@isbatak/panda-ds/recipes"
  import type { CollectionItem } from "@zag-js/collection"
  import type * as machine from "@zag-js/listbox"
  import type { ComponentProps } from "svelte"
  import type { WithCollectionProps } from "../collection/collection-types"
  import { Listbox } from "./listbox-parts"

  export type ListboxRootProps<T extends CollectionItem = CollectionItem> = WithCollectionProps<
    ComponentProps<typeof Listbox.Root>,
    machine.Props<T>
  > & ListboxVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts" generics="T extends CollectionItem = CollectionItem">
  import { attachments } from "../../utils/attachments"
  import { provideListboxStyles } from "./listbox-styles"

  let {
    ref = $bindable(null),
    value = $bindable(),
    highlightedValue = $bindable(),
    unstyled,
    class: className,
    ...props
  }: ListboxRootProps<T> = $props()
  const [variantProps, localProps] = $derived(listbox.splitVariantProps(props))
  const styles = $derived(listbox(variantProps))
  provideListboxStyles(() => styles)
</script>

<Listbox.Root
  bind:ref
  bind:value
  bind:highlightedValue
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
