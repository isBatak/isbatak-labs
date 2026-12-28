<script module lang="ts">
  import { tooltip, type TooltipVariantProps } from "@isbatak/panda-ds/recipes"
  import type { ComponentProps } from "svelte"
  import { Tooltip } from "./tooltip-parts"

  export type TooltipRootProps = ComponentProps<typeof Tooltip.Root> & TooltipVariantProps
</script>

<script lang="ts">
  import { attachments } from "../../utils/attachments"
  import { provideTooltipStyles } from "./tooltip-styles"

  let { open = $bindable(), triggerValue = $bindable(), ...props }: TooltipRootProps = $props()
  const [variantProps, localProps] = $derived(tooltip.splitVariantProps(props))
  const styles = $derived(tooltip(variantProps))
  provideTooltipStyles(() => styles)
</script>

<Tooltip.Root bind:open bind:triggerValue {...localProps} {...attachments(props)} />
