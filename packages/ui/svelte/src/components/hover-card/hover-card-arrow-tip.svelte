<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { HoverCard } from "./hover-card-parts"

  export type HoverCardArrowTipProps = ComponentProps<typeof HoverCard.ArrowTip> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useHoverCardStyles } from "./hover-card-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: HoverCardArrowTipProps = $props()
  const styles = useHoverCardStyles()
</script>

<HoverCard.ArrowTip bind:ref {...props} data-slot="arrowTip" class={[!unstyled && styles().arrowTip, className]} />
