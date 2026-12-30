<script module lang="ts">
  import type { ItemVariantProps } from "@isbatak/panda-ds/recipes"

  import type { SvelteHTMLElements } from "svelte/elements"

  import type { BoxProps } from "../box"

  export type ItemRootProps<T extends keyof SvelteHTMLElements = "div"> = BoxProps<T> &
    ItemVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts" generics="T extends keyof SvelteHTMLElements = 'div'">
  import { item } from "@isbatak/panda-ds/recipes"

  import { Box } from "../box"
  import { hasItemProps, provideItemStyles, useItemProps } from "./item-styles"
  import { attachments } from "../../utils/attachments"

  let { ref = $bindable(), unstyled, class: className, ...props }: ItemRootProps<T> = $props()
  const contextProps = hasItemProps() ? useItemProps() : undefined
  const [variantProps, rest] = $derived(item.splitVariantProps({ ...contextProps?.(), ...props }))
  const styles = $derived(item(variantProps))
  provideItemStyles(() => styles)
  const boxProps = $derived({ ...rest, ...attachments(props), class: [!unstyled && styles.root, className] } as Record<string, unknown>)
</script>

<Box as="div" bind:ref data-slot="root" {...boxProps} />
