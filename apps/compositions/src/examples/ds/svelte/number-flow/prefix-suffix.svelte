<script lang="ts">
  import { Button } from "@isbatak/svelte-ui/button"
  import { NumberFlow } from "@isbatak/svelte-ui/number-flow"
  import { HStack, Stack } from "@isbatak/svelte-ui/stack"
  import { css } from "styled-system/css"

  let value = $state(24)
</script>

<Stack gap="4" alignItems="center">
  <NumberFlow.Root {value} prefix="~" suffix=" min" class={css({ textStyle: "3xl", fontWeight: "semibold" })} />
  <HStack gap="2">
    <Button size="sm" variant="outline" onclick={() => (value = Math.max(0, value - 7))}>Sooner</Button>
    <Button size="sm" variant="outline" onclick={() => (value = value + 7)}>Later</Button>
  </HStack>
</Stack>
