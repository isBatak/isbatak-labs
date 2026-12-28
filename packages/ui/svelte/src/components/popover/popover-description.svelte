<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Popover } from "./popover-parts"

  export type PopoverDescriptionProps = ComponentProps<typeof Popover.Description> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { usePopoverStyles } from "./popover-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: PopoverDescriptionProps = $props()
  const styles = usePopoverStyles()
</script>

<Popover.Description
  bind:ref
  {...props}
  data-slot="description"
  class={[!unstyled && styles().description, className]}
/>
