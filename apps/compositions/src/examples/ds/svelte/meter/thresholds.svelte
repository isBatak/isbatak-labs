<script lang="ts">
  import { Meter } from "@isbatak/svelte-ui/meter"
  import { Stack } from "@isbatak/svelte-ui/stack"
  import { css } from "styled-system/css"
</script>

<Stack gap="5" w="full" maxW="xs">
  <Meter.Root value={35} low={60} high={85} optimum={10} class={css({ colorPalette: "green" })}>
    <Meter.Label>Disk C</Meter.Label>
    <Meter.ValueText />
    <Meter.Track>
      <Meter.Indicator />
    </Meter.Track>
  </Meter.Root>
  <Meter.Root value={72} low={60} high={85} optimum={10} class={css({ colorPalette: "green" })}>
    <Meter.Label>Disk D</Meter.Label>
    <Meter.ValueText />
    <Meter.Track>
      <Meter.Indicator />
    </Meter.Track>
  </Meter.Root>
  <Meter.Root value={94} low={60} high={85} optimum={10} class={css({ colorPalette: "green" })}>
    <Meter.Label>Disk E</Meter.Label>
    <Meter.ValueText />
    <Meter.Track>
      <Meter.Indicator />
    </Meter.Track>
  </Meter.Root>
</Stack>
