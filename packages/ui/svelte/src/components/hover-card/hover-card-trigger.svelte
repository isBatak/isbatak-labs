<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { HoverCard } from "./hover-card-parts"

  export type HoverCardTriggerProps = ComponentProps<typeof HoverCard.Trigger> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useHoverCardStyles } from "./hover-card-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: HoverCardTriggerProps = $props()
  const styles = useHoverCardStyles()
</script>

<HoverCard.Trigger bind:ref {...props} data-slot="trigger" class={[!unstyled && styles().trigger, className]} />
