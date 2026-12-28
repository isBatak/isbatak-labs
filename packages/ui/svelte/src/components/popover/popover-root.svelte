<script module lang="ts">
  import { popover, type PopoverVariantProps } from "@isbatak/panda-ds/recipes"
  import type { ComponentProps } from "svelte"
  import { Popover } from "./popover-parts"

  export type PopoverRootProps = ComponentProps<typeof Popover.Root> & PopoverVariantProps
</script>

<script lang="ts">
  import { attachments } from "../../utils/attachments"
  import { providePopoverStyles } from "./popover-styles"

  let { open = $bindable(), triggerValue = $bindable(), ...props }: PopoverRootProps = $props()
  const [variantProps, localProps] = $derived(popover.splitVariantProps(props))
  const styles = $derived(popover(variantProps))
  providePopoverStyles(() => styles)
</script>

<Popover.Root bind:open bind:triggerValue {...localProps} {...attachments(props)} />
