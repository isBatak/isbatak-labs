<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { TimePopover } from "./time-input-parts"

  export type TimeInputPositionerProps = ComponentProps<typeof TimePopover.Positioner> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useTimeInputStyles } from "./time-input-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: TimeInputPositionerProps = $props()
  const styles = useTimeInputStyles()
</script>

<TimePopover.Positioner bind:ref  {...props}  data-slot="positioner" class={[!unstyled && styles().positioner, className]} />
