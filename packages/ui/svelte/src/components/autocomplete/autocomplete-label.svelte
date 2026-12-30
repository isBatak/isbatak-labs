<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Autocomplete } from "./autocomplete-parts"

  export type AutocompleteLabelProps = ComponentProps<typeof Autocomplete.Label> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useAutocompleteStyles } from "./autocomplete-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: AutocompleteLabelProps = $props()
  const styles = useAutocompleteStyles()
</script>

<Autocomplete.Label bind:ref {...props} data-slot="label" class={[!unstyled && styles().label, className]} />
