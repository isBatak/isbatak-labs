<script module lang="ts">
  import type { SvelteHTMLElements } from "svelte/elements"

  import type { BoxProps } from "../box"

  export type AutocompleteItemDescriptionProps<T extends keyof SvelteHTMLElements = "div"> = BoxProps<T> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts" generics="T extends keyof SvelteHTMLElements = 'div'">
  import { Box } from "../box"
  import { useAutocompleteStyles } from "./autocomplete-styles"

  let { ref = $bindable(), unstyled, class: className, ...props }: AutocompleteItemDescriptionProps<T> = $props()
  const styles = useAutocompleteStyles()
  const boxProps = $derived({ ...props, class: [!unstyled && styles().itemDescription, className] } as Record<string, unknown>)
</script>

<Box as="div" bind:ref {...boxProps} data-slot="itemDescription" />
