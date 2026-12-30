import { Portal } from "@isbatak/react-ui/portal"
import { TimeInput } from "@isbatak/react-ui/time-input"

export function TimeInputSecondsDemo() {
  return (
    <TimeInput.Root granularity="second" defaultValue="09:30:15" maxW="xs">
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
          <TimeInput.Content />
        </TimeInput.Positioner>
      </Portal>
      <TimeInput.HiddenInput />
    </TimeInput.Root>
  )
}
