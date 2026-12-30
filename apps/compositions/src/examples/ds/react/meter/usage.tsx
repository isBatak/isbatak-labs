import { Meter } from "@isbatak/react-ui/meter"

export function MeterDemo() {
  return (
    <Meter.Root value={68} maxW="xs">
      <Meter.Label>Storage used</Meter.Label>
      <Meter.ValueText />
      <Meter.Track>
        <Meter.Indicator />
      </Meter.Track>
    </Meter.Root>
  )
}
