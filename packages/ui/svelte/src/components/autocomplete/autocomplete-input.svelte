<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Autocomplete } from "./autocomplete-parts"

  export type AutocompleteInputProps = ComponentProps<typeof Autocomplete.Input> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useAutocompleteStyles } from "./autocomplete-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: AutocompleteInputProps = $props()
  const styles = useAutocompleteStyles()
</script>

<Autocomplete.Input bind:ref {...props} data-slot="input" class={[!unstyled && styles().input, className]} />
