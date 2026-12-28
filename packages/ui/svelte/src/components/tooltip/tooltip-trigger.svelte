<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Tooltip } from "./tooltip-parts"

  export type TooltipTriggerProps = ComponentProps<typeof Tooltip.Trigger> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useTooltipStyles } from "./tooltip-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: TooltipTriggerProps = $props()
  const styles = useTooltipStyles()
</script>

<Tooltip.Trigger bind:ref {...props} data-slot="trigger" class={[!unstyled && styles().trigger, className]} />
