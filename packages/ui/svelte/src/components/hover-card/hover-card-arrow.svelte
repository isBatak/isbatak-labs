<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { HoverCard } from "./hover-card-parts"

  export type HoverCardArrowProps = ComponentProps<typeof HoverCard.Arrow> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useHoverCardStyles } from "./hover-card-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: HoverCardArrowProps = $props()
  const styles = useHoverCardStyles()
</script>

<HoverCard.Arrow bind:ref {...props} data-slot="arrow" class={[!unstyled && styles().arrow, className]} />
