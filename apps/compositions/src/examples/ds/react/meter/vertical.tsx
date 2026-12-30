import { Meter } from "@isbatak/react-ui/meter"
import { HStack } from "@isbatak/react-ui/stack"

export function MeterVerticalDemo() {
  return (
    <HStack gap="8">
      <Meter.Root orientation="vertical" value={40}>
        <Meter.Label>Low</Meter.Label>
        <Meter.ValueText />
        <Meter.Track>
          <Meter.Indicator />
        </Meter.Track>
      </Meter.Root>
      <Meter.Root orientation="vertical" value={68}>
        <Meter.Label>Mid</Meter.Label>
        <Meter.ValueText />
        <Meter.Track>
          <Meter.Indicator />
        </Meter.Track>
      </Meter.Root>
      <Meter.Root orientation="vertical" value={90}>
        <Meter.Label>High</Meter.Label>
        <Meter.ValueText />
        <Meter.Track>
          <Meter.Indicator />
        </Meter.Track>
      </Meter.Root>
    </HStack>
  )
}
