<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Autocomplete } from "./autocomplete-parts"

  export type AutocompleteItemTextProps = ComponentProps<typeof Autocomplete.ItemText> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useAutocompleteStyles } from "./autocomplete-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: AutocompleteItemTextProps = $props()
  const styles = useAutocompleteStyles()
</script>

<Autocomplete.ItemText bind:ref {...props} data-slot="itemText" class={[!unstyled && styles().itemText, className]} />
