import { Meter } from "@isbatak/react-ui/meter"
import { Stack } from "@isbatak/react-ui/stack"

export function MeterShapesDemo() {
  return (
    <Stack gap="5" w="full" maxW="xs">
      <Meter.Root shape="square" size="lg" value={68}>
        <Meter.Label>shape square</Meter.Label>
        <Meter.ValueText />
        <Meter.Track>
          <Meter.Indicator />
        </Meter.Track>
      </Meter.Root>
      <Meter.Root shape="rounded" size="lg" value={68}>
        <Meter.Label>shape rounded</Meter.Label>
        <Meter.ValueText />
        <Meter.Track>
          <Meter.Indicator />
        </Meter.Track>
      </Meter.Root>
      <Meter.Root shape="full" size="lg" value={68}>
        <Meter.Label>shape full</Meter.Label>
        <Meter.ValueText />
        <Meter.Track>
          <Meter.Indicator />
        </Meter.Track>
      </Meter.Root>
    </Stack>
  )
}
