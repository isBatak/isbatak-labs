<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Autocomplete } from "./autocomplete-parts"

  export type AutocompleteItemGroupProps = Omit<ComponentProps<typeof Autocomplete.ItemGroup>, "id"> & {
    id?: string | undefined
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useAutocompleteStyles } from "./autocomplete-styles"

  const uid = $props.id()
  let { ref = $bindable(null), id = uid, unstyled, class: className, ...props }: AutocompleteItemGroupProps = $props()
  const styles = useAutocompleteStyles()
</script>

<Autocomplete.ItemGroup bind:ref {id} {...props} data-slot="itemGroup" class={[!unstyled && styles().itemGroup, className]} />
