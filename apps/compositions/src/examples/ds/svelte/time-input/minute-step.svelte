<script lang="ts">
  import { Portal } from "@isbatak/svelte-ui/portal"
  import { TimeInput } from "@isbatak/svelte-ui/time-input"
  import { css } from "styled-system/css"
</script>

<TimeInput.Root hourCycle={24} defaultValue="09:30" class={css({ maxW: "xs" })}>
  <TimeInput.Label>Time</TimeInput.Label>
  <TimeInput.Control>
    <TimeInput.SegmentGroup>
      <TimeInput.Segments />
    </TimeInput.SegmentGroup>
    <TimeInput.IndicatorGroup>
      <TimeInput.ClearTrigger />
      <TimeInput.Trigger />
    </TimeInput.IndicatorGroup>
  </TimeInput.Control>
  <Portal>
    <TimeInput.Positioner>
      <TimeInput.Content>
        <TimeInput.Columns minuteStep={15} />
      </TimeInput.Content>
    </TimeInput.Positioner>
  </Portal>
  <TimeInput.HiddenInput />
</TimeInput.Root>
