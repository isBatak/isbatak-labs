import { Meter } from "@isbatak/react-ui/meter"

export function MeterFormatDemo() {
  return (
    <Meter.Root value={170} max={250} formatOptions={{ style: "unit", unit: "gigabyte" }} maxW="xs">
      <Meter.Label>Storage used</Meter.Label>
      <Meter.ValueText />
      <Meter.Track>
        <Meter.Indicator />
      </Meter.Track>
    </Meter.Root>
  )
}
