<script lang="ts">
  import { Meter } from "@isbatak/svelte-ui/meter"
  import { HStack } from "@isbatak/svelte-ui/stack"
</script>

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
