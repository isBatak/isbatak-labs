<script module lang="ts">
  import type { DateInputSegmentProps } from "./date-input-segment.svelte"

  export type DateInputSegmentsProps = Omit<DateInputSegmentProps, "segment">
</script>

<script lang="ts">
  import DateInputSegmentContext from "./date-input-segment-context.svelte"

  import DateInputSegment from "./date-input-segment.svelte"

  let props: DateInputSegmentsProps = $props()
</script>

<DateInputSegmentContext>
  {#snippet children(segment)}
    <DateInputSegment {segment} {...props} />
  {/snippet}
</DateInputSegmentContext>
