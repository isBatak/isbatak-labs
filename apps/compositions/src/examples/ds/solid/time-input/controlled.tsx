import { Stack } from "@isbatak/solid-ui/stack"
import { Text } from "@isbatak/solid-ui/text"
import { TimeInput } from "@isbatak/solid-ui/time-input"
import { Portal } from "@solidjs/web"
import { createSignal } from "solid-js"

export function TimeInputControlledDemo() {
  const [value, setValue] = createSignal("09:30")

  return (
    <Stack gap="3" w="full" maxW="xs">
      <TimeInput.Root value={value()} onValueChange={(details) => setValue(details.value)}>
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
        Value: {value() || "none"}
      </Text>
    </Stack>
  )
}
