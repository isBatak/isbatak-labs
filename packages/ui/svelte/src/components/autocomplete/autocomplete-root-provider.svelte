<script module lang="ts">
  import { autocomplete, type AutocompleteVariantProps } from "@isbatak/panda-ds/recipes"
  import type { ComponentProps } from "svelte"
  import { Autocomplete } from "./autocomplete-parts"

  export type AutocompleteRootProviderProps = ComponentProps<typeof Autocomplete.RootProvider> &
    AutocompleteVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { attachments } from "../../utils/attachments"
  import { provideAutocompleteStyles } from "./autocomplete-styles"

  let {
    ref = $bindable(null),
    unstyled,
    class: className,
    ...props
  }: AutocompleteRootProviderProps = $props()
  const [variantProps, localProps] = $derived(autocomplete.splitVariantProps(props))
  const styles = $derived(autocomplete(variantProps))
  provideAutocompleteStyles(() => styles)
</script>

<Autocomplete.RootProvider
  bind:ref
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
