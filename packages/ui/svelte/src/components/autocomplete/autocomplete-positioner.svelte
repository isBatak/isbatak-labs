<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Autocomplete } from "./autocomplete-parts"

  export type AutocompletePositionerProps = ComponentProps<typeof Autocomplete.Positioner> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useAutocompleteStyles } from "./autocomplete-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: AutocompletePositionerProps = $props()
  const styles = useAutocompleteStyles()
</script>

<Autocomplete.Positioner bind:ref {...props} data-slot="positioner" class={[!unstyled && styles().positioner, className]} />
