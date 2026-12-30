<script setup lang="ts">
import { Button } from "@isbatak/vue-ui/button"
import { createListCollection, ScrollPicker } from "@isbatak/vue-ui/scroll-picker"
import { Stack } from "@isbatak/vue-ui/stack"
import { Text } from "@isbatak/vue-ui/text"
import { ref } from "vue"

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

const value = ref<string | null>("April")
</script>

<template>
  <Stack gap="3" w="full" maxW="48">
    <ScrollPicker.Root :collection="months" v-model="value">
      <ScrollPicker.Label>Month</ScrollPicker.Label>
      <ScrollPicker.Control>
        <ScrollPicker.Indicator />
        <ScrollPicker.Viewport />
      </ScrollPicker.Control>
      <ScrollPicker.HiddenInput />
    </ScrollPicker.Root>
    <Text textStyle="sm" color="fg.muted">Selected: {{ value ?? "none" }}</Text>
    <Button size="sm" variant="outline" @click="value = 'December'">Go to December</Button>
  </Stack>
</template>
