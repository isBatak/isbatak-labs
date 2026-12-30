<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { TimeField } from "./time-input-parts"

  export type TimeInputControlProps = ComponentProps<typeof TimeField.Control> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { TimePopover } from "./time-input-parts"
  import { useTimeInputStyles } from "./time-input-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: TimeInputControlProps = $props()
  const styles = useTimeInputStyles()
  const dropdown = TimePopover.useContext()!
</script>

<TimeField.Control bind:ref {...dropdown.api.getAnchorProps()} {...props}  data-slot="control" class={[!unstyled && styles().control, className]} />
