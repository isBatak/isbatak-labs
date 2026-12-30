<script lang="ts">
  import { createListCollection, ScrollPicker } from "@isbatak/svelte-ui/scroll-picker"
  import { HStack } from "@isbatak/svelte-ui/stack"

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
</script>

<HStack gap="6" w="full" maxW="xl" alignItems="flex-start">
  <ScrollPicker.Root collection={months} variant="subtle" defaultValue="April">
    <ScrollPicker.Label>variant subtle</ScrollPicker.Label>
    <ScrollPicker.Control>
      <ScrollPicker.Indicator />
      <ScrollPicker.Viewport />
    </ScrollPicker.Control>
    <ScrollPicker.HiddenInput />
  </ScrollPicker.Root>
  <ScrollPicker.Root collection={months} variant="outline" defaultValue="April">
    <ScrollPicker.Label>variant outline</ScrollPicker.Label>
    <ScrollPicker.Control>
      <ScrollPicker.Indicator />
      <ScrollPicker.Viewport />
    </ScrollPicker.Control>
    <ScrollPicker.HiddenInput />
  </ScrollPicker.Root>
  <ScrollPicker.Root collection={months} variant="plain" defaultValue="April">
    <ScrollPicker.Label>variant plain</ScrollPicker.Label>
    <ScrollPicker.Control>
      <ScrollPicker.Indicator />
      <ScrollPicker.Viewport />
    </ScrollPicker.Control>
    <ScrollPicker.HiddenInput />
  </ScrollPicker.Root>
</HStack>
