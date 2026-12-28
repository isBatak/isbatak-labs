<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Tooltip } from "./tooltip-parts"

  export type TooltipPositionerProps = ComponentProps<typeof Tooltip.Positioner> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useTooltipStyles } from "./tooltip-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: TooltipPositionerProps = $props()
  const styles = useTooltipStyles()
</script>

<Tooltip.Positioner bind:ref {...props} data-slot="positioner" class={[!unstyled && styles().positioner, className]} />
