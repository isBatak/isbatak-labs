import { Portal } from "@isbatak/react-ui/portal"
import { Stack } from "@isbatak/react-ui/stack"
import { Text } from "@isbatak/react-ui/text"
import { TimeInput } from "@isbatak/react-ui/time-input"
import { useState } from "react"

export function TimeInputControlledDemo() {
  const [value, setValue] = useState("09:30")

  return (
    <Stack gap="3" w="full" maxW="xs">
      <TimeInput.Root value={value} onValueChange={(details) => setValue(details.value)}>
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
      <Text textStyle="sm" color="fg.muted">
        Value: {value || "none"}
      </Text>
    </Stack>
  )
}
