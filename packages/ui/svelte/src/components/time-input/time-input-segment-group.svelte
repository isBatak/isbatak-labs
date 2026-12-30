<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { TimeField } from "./time-input-parts"

  export type TimeInputSegmentGroupProps = ComponentProps<typeof TimeField.SegmentGroup> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useTimeInputStyles } from "./time-input-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: TimeInputSegmentGroupProps = $props()
  const styles = useTimeInputStyles()
</script>

<TimeField.SegmentGroup bind:ref  {...props}  data-slot="segmentGroup" class={[!unstyled && styles().segmentGroup, className]} />
