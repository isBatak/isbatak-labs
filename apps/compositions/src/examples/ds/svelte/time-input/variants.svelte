<script lang="ts">
  import { Portal } from "@isbatak/svelte-ui/portal"
  import { Stack } from "@isbatak/svelte-ui/stack"
  import { TimeInput } from "@isbatak/svelte-ui/time-input"
</script>

<Stack gap="4" w="full" maxW="xs">
  <TimeInput.Root variant="outline" defaultValue="09:30">
    <TimeInput.Label>variant outline</TimeInput.Label>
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
  <TimeInput.Root variant="subtle" defaultValue="09:30">
    <TimeInput.Label>variant subtle</TimeInput.Label>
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
  <TimeInput.Root variant="plain" defaultValue="09:30">
    <TimeInput.Label>variant plain</TimeInput.Label>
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
  <TimeInput.Root variant="flushed" defaultValue="09:30">
    <TimeInput.Label>variant flushed</TimeInput.Label>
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
