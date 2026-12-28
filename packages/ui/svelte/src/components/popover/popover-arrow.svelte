<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Popover } from "./popover-parts"

  export type PopoverArrowProps = ComponentProps<typeof Popover.Arrow> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { usePopoverStyles } from "./popover-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: PopoverArrowProps = $props()
  const styles = usePopoverStyles()
</script>

<Popover.Arrow bind:ref {...props} data-slot="arrow" class={[!unstyled && styles().arrow, className]} />
