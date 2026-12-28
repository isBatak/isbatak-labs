<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { HoverCard } from "./hover-card-parts"

  export type HoverCardContentProps = ComponentProps<typeof HoverCard.Content> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useHoverCardStyles } from "./hover-card-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: HoverCardContentProps = $props()
  const styles = useHoverCardStyles()
</script>

<HoverCard.Content bind:ref {...props} data-slot="content" class={[!unstyled && styles().content, className]} />
