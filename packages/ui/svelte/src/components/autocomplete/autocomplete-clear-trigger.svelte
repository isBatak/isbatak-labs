<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Autocomplete } from "./autocomplete-parts"

  export type AutocompleteClearTriggerProps = ComponentProps<typeof Autocomplete.ClearTrigger> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { Icon } from "../icon"
  import { useAutocompleteStyles } from "./autocomplete-styles"

  let { ref = $bindable(null), unstyled, class: className, children, ...props }: AutocompleteClearTriggerProps = $props()
  const styles = useAutocompleteStyles()
</script>

<Autocomplete.ClearTrigger bind:ref {...props} data-slot="clearTrigger" class={[!unstyled && styles().clearTrigger, className]}>{#if children}{@render children()}{:else}<Icon name="close" />{/if}</Autocomplete.ClearTrigger>
