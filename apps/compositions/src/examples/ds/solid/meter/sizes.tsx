import { Meter } from "@isbatak/solid-ui/meter"
import { Stack } from "@isbatak/solid-ui/stack"

export function MeterSizesDemo() {
  return (
    <Stack gap="5" w="full" maxW="xs">
      <Meter.Root size="xs" value={68}>
        <Meter.Label>size xs</Meter.Label>
        <Meter.ValueText />
        <Meter.Track>
          <Meter.Indicator />
        </Meter.Track>
      </Meter.Root>
      <Meter.Root size="sm" value={68}>
        <Meter.Label>size sm</Meter.Label>
        <Meter.ValueText />
        <Meter.Track>
          <Meter.Indicator />
        </Meter.Track>
      </Meter.Root>
      <Meter.Root size="md" value={68}>
        <Meter.Label>size md</Meter.Label>
        <Meter.ValueText />
        <Meter.Track>
          <Meter.Indicator />
        </Meter.Track>
      </Meter.Root>
      <Meter.Root size="lg" value={68}>
        <Meter.Label>size lg</Meter.Label>
        <Meter.ValueText />
        <Meter.Track>
          <Meter.Indicator />
        </Meter.Track>
      </Meter.Root>
      <Meter.Root size="xl" value={68}>
        <Meter.Label>size xl</Meter.Label>
        <Meter.ValueText />
        <Meter.Track>
          <Meter.Indicator />
        </Meter.Track>
      </Meter.Root>
    </Stack>
  )
}
