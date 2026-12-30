<script module lang="ts">
  import { autocomplete, type AutocompleteVariantProps } from "@isbatak/panda-ds/recipes"
  import type { CollectionItem } from "@zag-js/collection"
  import type * as machine from "@zag-js/autocomplete"
  import type { ComponentProps } from "svelte"
  import type { WithCollectionProps } from "../collection/collection-types"
  import { Autocomplete } from "./autocomplete-parts"

  export type AutocompleteRootProps<T extends CollectionItem = CollectionItem> = WithCollectionProps<
    ComponentProps<typeof Autocomplete.Root>,
    machine.Props<T>
  > &
    AutocompleteVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts" generics="T extends CollectionItem = CollectionItem">
  import { attachments } from "../../utils/attachments"
  import { provideAutocompleteStyles } from "./autocomplete-styles"

  let {
    ref = $bindable(null),
    value = $bindable(),
    open = $bindable(),
    highlightedValue = $bindable(),
    unstyled,
    class: className,
    ...props
  }: AutocompleteRootProps<T> = $props()
  const [variantProps, localProps] = $derived(autocomplete.splitVariantProps(props))
  const styles = $derived(autocomplete(variantProps))
  provideAutocompleteStyles(() => styles)
</script>

<Autocomplete.Root
  bind:ref
  bind:value
  bind:open
  bind:highlightedValue
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
