<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Autocomplete } from "./autocomplete-parts"

  export type AutocompleteEmptyProps = ComponentProps<typeof Autocomplete.Empty> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useAutocompleteStyles } from "./autocomplete-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: AutocompleteEmptyProps = $props()
  const styles = useAutocompleteStyles()
</script>

<Autocomplete.Empty bind:ref {...props} data-slot="empty" class={[!unstyled && styles().empty, className]} />
