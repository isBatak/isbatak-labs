<script module lang="ts">
  import type { SvelteHTMLElements } from "svelte/elements"

  import type { BoxProps } from "../box"

  export type ItemTitleProps<T extends keyof SvelteHTMLElements = "span"> = BoxProps<T> & { unstyled?: boolean | undefined }
</script>

<script lang="ts" generics="T extends keyof SvelteHTMLElements = 'span'">
  import { Box } from "../box"
  import { useItemStyles } from "./item-styles"

  let { ref = $bindable(), unstyled, class: className, ...props }: ItemTitleProps<T> = $props()
  const styles = useItemStyles()
  const boxProps = $derived({ ...props, class: [!unstyled && styles().title, className] } as Record<string, unknown>)
</script>

<Box as="span" bind:ref data-slot="title" {...boxProps} />
