<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Popover } from "./popover-parts"

  export type PopoverTitleProps = ComponentProps<typeof Popover.Title> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { usePopoverStyles } from "./popover-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: PopoverTitleProps = $props()
  const styles = usePopoverStyles()
</script>

<Popover.Title bind:ref {...props} data-slot="title" class={[!unstyled && styles().title, className]} />
