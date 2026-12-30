<script lang="ts">
  import { createListCollection, ScrollPicker } from "@isbatak/svelte-ui/scroll-picker"
  import { css } from "styled-system/css"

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
    isItemDisabled: (item) => item === "May",
  })
</script>

<ScrollPicker.Root collection={months} defaultValue="April" class={css({ maxW: "48" })}>
  <ScrollPicker.Label>Month</ScrollPicker.Label>
  <ScrollPicker.Control>
    <ScrollPicker.Indicator />
    <ScrollPicker.Viewport />
  </ScrollPicker.Control>
  <ScrollPicker.HiddenInput />
</ScrollPicker.Root>
