<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Autocomplete } from "./autocomplete-parts"

  export type AutocompleteControlProps = ComponentProps<typeof Autocomplete.Control> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useAutocompleteStyles } from "./autocomplete-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: AutocompleteControlProps = $props()
  const styles = useAutocompleteStyles()
</script>

<Autocomplete.Control bind:ref {...props} data-slot="control" class={[!unstyled && styles().control, className]} />
