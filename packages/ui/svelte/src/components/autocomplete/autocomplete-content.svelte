<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Autocomplete } from "./autocomplete-parts"

  export type AutocompleteContentProps = ComponentProps<typeof Autocomplete.Content> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useAutocompleteStyles } from "./autocomplete-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: AutocompleteContentProps = $props()
  const styles = useAutocompleteStyles()
</script>

<Autocomplete.Content bind:ref {...props} data-slot="content" class={[!unstyled && styles().content, className]} />
