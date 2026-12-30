<script lang="ts">
  import { Button } from "@isbatak/svelte-ui/button"
  import { NumberFlow } from "@isbatak/svelte-ui/number-flow"
  import { Stack } from "@isbatak/svelte-ui/stack"
  import { css } from "styled-system/css"

  let value = $state(1284.5)
</script>

<Stack gap="3" alignItems="center">
  <NumberFlow.Root
    {value}
    formatOptions={{ style: "currency", currency: "EUR" }}
    class={css({ textStyle: "2xl", fontWeight: "semibold" })}
  />
  <NumberFlow.Root
    value={value * 1000}
    formatOptions={{ notation: "compact" }}
    class={css({ textStyle: "2xl", fontWeight: "semibold" })}
  />
  <NumberFlow.Root
    value={value / 10000}
    formatOptions={{ style: "percent", minimumFractionDigits: 1 }}
    class={css({ textStyle: "2xl", fontWeight: "semibold" })}
  />
  <Button
    size="sm"
    variant="outline"
    onclick={() => (value = value === 1284.5 ? 6930.25 : 1284.5)}
  >
    Change the value
  </Button>
</Stack>
