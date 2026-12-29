<script module lang="ts">
  import type { SvelteHTMLElements } from "svelte/elements"

  import type { BoxProps } from "../box"

  export type ItemFooterProps<T extends keyof SvelteHTMLElements = "div"> = BoxProps<T> & { unstyled?: boolean | undefined }
</script>

<script lang="ts" generics="T extends keyof SvelteHTMLElements = 'div'">
  import { Box } from "../box"
  import { useItemStyles } from "./item-styles"

  let { ref = $bindable(), unstyled, class: className, ...props }: ItemFooterProps<T> = $props()
  const styles = useItemStyles()
  const boxProps = $derived({ ...props, class: [!unstyled && styles().footer, className] } as Record<string, unknown>)
</script>

<Box as="div" bind:ref data-slot="footer" {...boxProps} />
