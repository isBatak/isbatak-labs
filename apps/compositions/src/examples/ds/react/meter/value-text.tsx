import { Meter } from "@isbatak/react-ui/meter"

const translations = {
  value: (details: { value: number; max: number }) => `${details.value} of ${details.max} seats taken`,
}

export function MeterValueTextDemo() {
  return (
    <Meter.Root value={18} max={24} translations={translations} maxW="xs">
      <Meter.Label>Workshop</Meter.Label>
      <Meter.ValueText />
      <Meter.Track>
        <Meter.Indicator />
      </Meter.Track>
    </Meter.Root>
  )
}
