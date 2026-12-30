<script lang="ts">
  import { Meter } from "@isbatak/svelte-ui/meter"
  import { css } from "styled-system/css"
</script>

<Meter.Root value={68} class={css({ maxW: "xs" })}>
  <Meter.Label>Storage used</Meter.Label>
  <Meter.ValueText />
  <Meter.Track>
    <Meter.Indicator />
  </Meter.Track>
</Meter.Root>
