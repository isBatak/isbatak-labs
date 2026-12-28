<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { DateInput } from "./date-input-parts"

  export type DateInputSegmentGroupProps = ComponentProps<typeof DateInput.SegmentGroup> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useDateInputStyles } from "./date-input-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: DateInputSegmentGroupProps = $props()
  const styles = useDateInputStyles()
</script>

<DateInput.SegmentGroup
  bind:ref
  {...props}
  data-slot="segmentGroup"
  class={[!unstyled && styles().segmentGroup, className]}
/>
