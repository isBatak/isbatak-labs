<script module lang="ts">
  import type { TimeInputSegmentProps } from "./time-input-segment.svelte"

  export type TimeInputSegmentsProps = Omit<TimeInputSegmentProps, "segment">
</script>

<script lang="ts">
  import TimeInputSegmentContext from "./time-input-segment-context.svelte"
  import TimeInputSegment from "./time-input-segment.svelte"

  let props: TimeInputSegmentsProps = $props()
</script>

<TimeInputSegmentContext>
  {#snippet children(segment)}
    <TimeInputSegment {segment} {...props} />
  {/snippet}
</TimeInputSegmentContext>
