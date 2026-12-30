<script lang="ts">
  import { Meter } from "@isbatak/svelte-ui/meter"
  import { css } from "styled-system/css"

  const translations = {
    value: (details: { value: number; max: number }) => `${details.value} of ${details.max} seats taken`,
  }
</script>

<Meter.Root value={18} max={24} {translations} class={css({ maxW: "xs" })}>
  <Meter.Label>Workshop</Meter.Label>
  <Meter.ValueText />
  <Meter.Track>
    <Meter.Indicator />
  </Meter.Track>
</Meter.Root>
