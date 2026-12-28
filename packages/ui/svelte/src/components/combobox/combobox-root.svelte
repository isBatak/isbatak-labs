<script module lang="ts">
  import { combobox, type ComboboxVariantProps } from "@isbatak/panda-ds/recipes"
  import type { CollectionItem } from "@zag-js/collection"
  import type * as machine from "@zag-js/combobox"
  import type { ComponentProps } from "svelte"
  import type { WithCollectionProps } from "../collection/collection-types"
  import { Combobox } from "./combobox-parts"

  export type ComboboxRootProps<T extends CollectionItem = CollectionItem> = WithCollectionProps<
    ComponentProps<typeof Combobox.Root>,
    machine.Props<T>
  > &
    ComboboxVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts" generics="T extends CollectionItem = CollectionItem">
  import { attachments } from "../../utils/attachments"
  import { provideComboboxStyles } from "./combobox-styles"

  let {
    ref = $bindable(null),
    value = $bindable(),
    open = $bindable(),
    inputValue = $bindable(),
    highlightedValue = $bindable(),
    unstyled,
    class: className,
    ...props
  }: ComboboxRootProps<T> = $props()
  const [variantProps, localProps] = $derived(combobox.splitVariantProps(props))
  const styles = $derived(combobox(variantProps))
  provideComboboxStyles(() => styles)
</script>

<Combobox.Root
  bind:ref
  bind:value
  bind:open
  bind:inputValue
  bind:highlightedValue
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
