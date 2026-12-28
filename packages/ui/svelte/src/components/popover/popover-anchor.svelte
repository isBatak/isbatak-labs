<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Popover } from "./popover-parts"

  export type PopoverAnchorProps = ComponentProps<typeof Popover.Anchor> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { usePopoverStyles } from "./popover-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: PopoverAnchorProps = $props()
  const styles = usePopoverStyles()
</script>

<Popover.Anchor bind:ref {...props} data-slot="anchor" class={[!unstyled && styles().anchor, className]} />
