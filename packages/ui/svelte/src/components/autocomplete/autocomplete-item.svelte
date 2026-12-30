<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Autocomplete } from "./autocomplete-parts"

  export type AutocompleteItemProps = ComponentProps<typeof Autocomplete.Item> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useAutocompleteStyles } from "./autocomplete-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: AutocompleteItemProps = $props()
  const styles = useAutocompleteStyles()
</script>

<Autocomplete.Item bind:ref {...props} data-slot="item" class={[!unstyled && styles().item, className]} />
