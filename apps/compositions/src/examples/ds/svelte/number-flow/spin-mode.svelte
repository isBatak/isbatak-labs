<script lang="ts">
  import { Button } from "@isbatak/svelte-ui/button"
  import { NumberFlow } from "@isbatak/svelte-ui/number-flow"
  import { Stack } from "@isbatak/svelte-ui/stack"
  import { Text } from "@isbatak/svelte-ui/text"
  import { css } from "styled-system/css"

  let value = $state(128)
</script>

<Stack gap="4" alignItems="center">
  <Stack gap="1" alignItems="center">
    <Text textStyle="sm" color="fg.muted">auto</Text>
    <NumberFlow.Root {value} class={css({ textStyle: "2xl", fontWeight: "semibold" })} />
  </Stack>
  <Stack gap="1" alignItems="center">
    <Text textStyle="sm" color="fg.muted">continuous</Text>
    <NumberFlow.Root {value} spinMode="continuous" class={css({ textStyle: "2xl", fontWeight: "semibold" })} />
  </Stack>
  <Button size="sm" variant="outline" onclick={() => (value = value === 128 ? 942 : 128)}>Change the value</Button>
</Stack>
