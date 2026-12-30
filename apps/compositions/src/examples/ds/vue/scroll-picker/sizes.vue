<script setup lang="ts">
import { createListCollection, ScrollPicker } from "@isbatak/vue-ui/scroll-picker"
import { HStack } from "@isbatak/vue-ui/stack"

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

<template>
  <HStack gap="6" w="full" maxW="xl" alignItems="flex-start">
    <ScrollPicker.Root :collection="months" size="sm" defaultValue="April">
      <ScrollPicker.Label>size sm</ScrollPicker.Label>
      <ScrollPicker.Control>
        <ScrollPicker.Indicator />
        <ScrollPicker.Viewport />
      </ScrollPicker.Control>
      <ScrollPicker.HiddenInput />
    </ScrollPicker.Root>
    <ScrollPicker.Root :collection="months" size="md" defaultValue="April">
      <ScrollPicker.Label>size md</ScrollPicker.Label>
      <ScrollPicker.Control>
        <ScrollPicker.Indicator />
        <ScrollPicker.Viewport />
      </ScrollPicker.Control>
      <ScrollPicker.HiddenInput />
    </ScrollPicker.Root>
    <ScrollPicker.Root :collection="months" size="lg" defaultValue="April">
      <ScrollPicker.Label>size lg</ScrollPicker.Label>
      <ScrollPicker.Control>
        <ScrollPicker.Indicator />
        <ScrollPicker.Viewport />
      </ScrollPicker.Control>
      <ScrollPicker.HiddenInput />
    </ScrollPicker.Root>
  </HStack>
</template>
