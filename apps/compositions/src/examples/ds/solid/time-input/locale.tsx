import { Stack } from "@isbatak/solid-ui/stack"
import { TimeInput } from "@isbatak/solid-ui/time-input"
import { Portal } from "@solidjs/web"

export function TimeInputLocaleDemo() {
  return (
    <Stack gap="4" w="full" maxW="xs">
      <TimeInput.Root locale="en-US" defaultValue="17:45">
        <TimeInput.Label>English</TimeInput.Label>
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
      <TimeInput.Root locale="de-DE" defaultValue="17:45">
        <TimeInput.Label>German</TimeInput.Label>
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
      <TimeInput.Root locale="ko-KR" defaultValue="17:45">
        <TimeInput.Label>Korean</TimeInput.Label>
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
