<script lang="ts">
  import { Button } from "@isbatak/svelte-ui/button"
  import { NumberFlow } from "@isbatak/svelte-ui/number-flow"
  import { HStack, Stack } from "@isbatak/svelte-ui/stack"
  import { css } from "styled-system/css"

  let value = $state(1240)
</script>

<Stack gap="4" alignItems="center">
  <NumberFlow.Root {value} class={css({ textStyle: "4xl", fontWeight: "semibold" })} />
  <HStack gap="2">
    <Button size="sm" variant="outline" onclick={() => (value = value - 85)}>Remove 85</Button>
    <Button size="sm" variant="outline" onclick={() => (value = value + 85)}>Add 85</Button>
  </HStack>
</Stack>
