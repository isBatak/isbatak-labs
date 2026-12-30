<script setup lang="ts">
import { createListCollection, ScrollPicker } from "@isbatak/vue-ui/scroll-picker"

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

<template>
  <ScrollPicker.Root :collection="months" defaultValue="April" maxW="48">
    <ScrollPicker.Label>Month</ScrollPicker.Label>
    <ScrollPicker.Control>
      <ScrollPicker.Indicator />
      <ScrollPicker.Viewport />
    </ScrollPicker.Control>
    <ScrollPicker.HiddenInput />
  </ScrollPicker.Root>
</template>
