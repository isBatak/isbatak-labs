<script lang="ts">
  import { Button } from "@isbatak/svelte-ui/button"
  import { createListCollection, ScrollPicker } from "@isbatak/svelte-ui/scroll-picker"
  import { Stack } from "@isbatak/svelte-ui/stack"
  import { Text } from "@isbatak/svelte-ui/text"

  const months = createListCollection({
    items: [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ],
  })

  let value = $state<string | null>("April")
</script>

<Stack gap="3" w="full" maxW="48">
  <ScrollPicker.Root collection={months} bind:value>
    <ScrollPicker.Label>Month</ScrollPicker.Label>
    <ScrollPicker.Control>
      <ScrollPicker.Indicator />
      <ScrollPicker.Viewport />
    </ScrollPicker.Control>
    <ScrollPicker.HiddenInput />
  </ScrollPicker.Root>
  <Text textStyle="sm" color="fg.muted">Selected: {value ?? "none"}</Text>
  <Button size="sm" variant="outline" onclick={() => (value = "December")}>Go to December</Button>
</Stack>
