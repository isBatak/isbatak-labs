import { Portal } from "@isbatak/react-ui/portal"
import { Stack } from "@isbatak/react-ui/stack"
import { TimeInput } from "@isbatak/react-ui/time-input"

export function TimeInputSizesDemo() {
  return (
    <Stack gap="4" w="full" maxW="xs">
      <TimeInput.Root size="2xs" defaultValue="09:30">
        <TimeInput.Label>size 2xs</TimeInput.Label>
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
      <TimeInput.Root size="xs" defaultValue="09:30">
        <TimeInput.Label>size xs</TimeInput.Label>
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
      <TimeInput.Root size="sm" defaultValue="09:30">
        <TimeInput.Label>size sm</TimeInput.Label>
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
      <TimeInput.Root size="md" defaultValue="09:30">
        <TimeInput.Label>size md</TimeInput.Label>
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
      <TimeInput.Root size="lg" defaultValue="09:30">
        <TimeInput.Label>size lg</TimeInput.Label>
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
      <TimeInput.Root size="xl" defaultValue="09:30">
        <TimeInput.Label>size xl</TimeInput.Label>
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
      <TimeInput.Root size="2xl" defaultValue="09:30">
        <TimeInput.Label>size 2xl</TimeInput.Label>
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
  )
}
