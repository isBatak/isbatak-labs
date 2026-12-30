import { Portal } from "@isbatak/react-ui/portal"
import { TimeInput } from "@isbatak/react-ui/time-input"

export function TimeInputMinMaxDemo() {
  return (
    <TimeInput.Root min="09:00" max="17:00" hourCycle={24} defaultValue="09:30" maxW="xs">
      <TimeInput.Label>Opening hours</TimeInput.Label>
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
