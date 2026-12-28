<script module lang="ts">
  import { hoverCard, type HoverCardVariantProps } from "@isbatak/panda-ds/recipes"
  import type { ComponentProps } from "svelte"
  import { HoverCard } from "./hover-card-parts"

  export type HoverCardRootProps = ComponentProps<typeof HoverCard.Root> & HoverCardVariantProps
</script>

<script lang="ts">
  import { attachments } from "../../utils/attachments"
  import { provideHoverCardStyles } from "./hover-card-styles"

  let { open = $bindable(), triggerValue = $bindable(), ...props }: HoverCardRootProps = $props()
  const [variantProps, localProps] = $derived(hoverCard.splitVariantProps(props))
  const styles = $derived(hoverCard(variantProps))
  provideHoverCardStyles(() => styles)
</script>

<HoverCard.Root bind:open bind:triggerValue {...localProps} {...attachments(props)} />
