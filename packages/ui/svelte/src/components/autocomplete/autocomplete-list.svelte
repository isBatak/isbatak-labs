<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Autocomplete } from "./autocomplete-parts"

  export type AutocompleteListProps = ComponentProps<typeof Autocomplete.List> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useAutocompleteStyles } from "./autocomplete-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: AutocompleteListProps = $props()
  const styles = useAutocompleteStyles()
</script>

<Autocomplete.List bind:ref {...props} data-slot="list" class={[!unstyled && styles().list, className]} />
