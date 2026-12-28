<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Popover } from "./popover-parts"

  export type PopoverArrowTipProps = ComponentProps<typeof Popover.ArrowTip> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { usePopoverStyles } from "./popover-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: PopoverArrowTipProps = $props()
  const styles = usePopoverStyles()
</script>

<Popover.ArrowTip bind:ref {...props} data-slot="arrowTip" class={[!unstyled && styles().arrowTip, className]} />
