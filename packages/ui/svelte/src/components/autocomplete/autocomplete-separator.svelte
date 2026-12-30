<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Autocomplete } from "./autocomplete-parts"

  export type AutocompleteSeparatorProps = ComponentProps<typeof Autocomplete.Separator> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useAutocompleteStyles } from "./autocomplete-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: AutocompleteSeparatorProps = $props()
  const styles = useAutocompleteStyles()
</script>

<Autocomplete.Separator bind:ref {...props} data-slot="separator" class={[!unstyled && styles().separator, className]} />
