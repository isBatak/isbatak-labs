<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { HoverCard } from "./hover-card-parts"

  export type HoverCardPositionerProps = ComponentProps<typeof HoverCard.Positioner> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useHoverCardStyles } from "./hover-card-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: HoverCardPositionerProps = $props()
  const styles = useHoverCardStyles()
</script>

<HoverCard.Positioner
  bind:ref
  {...props}
  data-slot="positioner"
  class={[!unstyled && styles().positioner, className]}
/>
