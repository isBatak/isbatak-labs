<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Autocomplete } from "./autocomplete-parts"

  export type AutocompleteTriggerProps = ComponentProps<typeof Autocomplete.Trigger> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { Icon } from "../icon"
  import { useAutocompleteStyles } from "./autocomplete-styles"

  let { ref = $bindable(null), unstyled, class: className, children, ...props }: AutocompleteTriggerProps = $props()
  const styles = useAutocompleteStyles()
</script>

<Autocomplete.Trigger bind:ref {...props} data-slot="trigger" class={[!unstyled && styles().trigger, className]}>{#if children}{@render children()}{:else}<Icon name="chevron-down" />{/if}</Autocomplete.Trigger>
