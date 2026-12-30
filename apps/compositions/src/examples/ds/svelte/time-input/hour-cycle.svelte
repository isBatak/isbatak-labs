<script lang="ts">
  import { Portal } from "@isbatak/svelte-ui/portal"
  import { Stack } from "@isbatak/svelte-ui/stack"
  import { TimeInput } from "@isbatak/svelte-ui/time-input"
</script>

<Stack gap="4" w="full" maxW="xs">
  <TimeInput.Root hourCycle={12} defaultValue="17:45">
    <TimeInput.Label>12-hour</TimeInput.Label>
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
        <TimeInput.Content />
      </TimeInput.Positioner>
    </Portal>
    <TimeInput.HiddenInput />
  </TimeInput.Root>
  <TimeInput.Root hourCycle={24} defaultValue="17:45">
    <TimeInput.Label>24-hour</TimeInput.Label>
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
        <TimeInput.Content />
      </TimeInput.Positioner>
    </Portal>
    <TimeInput.HiddenInput />
  </TimeInput.Root>
</Stack>
