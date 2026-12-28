<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Popover } from "./popover-parts"

  export type PopoverPositionerProps = ComponentProps<typeof Popover.Positioner> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { usePopoverStyles } from "./popover-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: PopoverPositionerProps = $props()
  const styles = usePopoverStyles()
</script>

<Popover.Positioner bind:ref {...props} data-slot="positioner" class={[!unstyled && styles().positioner, className]} />
