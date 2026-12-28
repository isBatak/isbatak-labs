<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Tooltip } from "./tooltip-parts"

  export type TooltipContentProps = ComponentProps<typeof Tooltip.Content> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useTooltipStyles } from "./tooltip-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: TooltipContentProps = $props()
  const styles = useTooltipStyles()
</script>

<Tooltip.Content bind:ref {...props} data-slot="content" class={[!unstyled && styles().content, className]} />
