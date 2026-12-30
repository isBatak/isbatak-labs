import { Meter } from "@isbatak/react-ui/meter"
import { Stack } from "@isbatak/react-ui/stack"

export function MeterVariantsDemo() {
  return (
    <Stack gap="5" w="full" maxW="xs">
      <Meter.Root variant="outline" value={68}>
        <Meter.Label>variant outline</Meter.Label>
        <Meter.ValueText />
        <Meter.Track>
          <Meter.Indicator />
        </Meter.Track>
      </Meter.Root>
      <Meter.Root variant="subtle" value={68}>
        <Meter.Label>variant subtle</Meter.Label>
        <Meter.ValueText />
        <Meter.Track>
          <Meter.Indicator />
        </Meter.Track>
      </Meter.Root>
    </Stack>
  )
}
