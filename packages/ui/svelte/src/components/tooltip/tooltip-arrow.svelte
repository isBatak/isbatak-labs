<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Tooltip } from "./tooltip-parts"

  export type TooltipArrowProps = ComponentProps<typeof Tooltip.Arrow> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useTooltipStyles } from "./tooltip-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: TooltipArrowProps = $props()
  const styles = useTooltipStyles()
</script>

<Tooltip.Arrow bind:ref {...props} data-slot="arrow" class={[!unstyled && styles().arrow, className]} />
