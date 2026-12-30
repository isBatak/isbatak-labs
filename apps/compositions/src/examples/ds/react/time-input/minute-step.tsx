import { Portal } from "@isbatak/react-ui/portal"
import { TimeInput } from "@isbatak/react-ui/time-input"

export function TimeInputMinuteStepDemo() {
  return (
    <TimeInput.Root hourCycle={24} defaultValue="09:30" maxW="xs">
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
  )
}
