<script setup lang="ts">
import { Button } from "@isbatak/vue-ui/button"
import { NumberFlow } from "@isbatak/vue-ui/number-flow"
import { Stack } from "@isbatak/vue-ui/stack"
import { ref } from "vue"

const value = ref(1284.5)
</script>

<template>
  <Stack gap="3" alignItems="center">
    <NumberFlow.Root
      :value="value"
      :formatOptions="{ style: 'currency', currency: 'EUR' }"
      textStyle="2xl"
      fontWeight="semibold"
    />
    <NumberFlow.Root
      :value="value * 1000"
      :formatOptions="{ notation: 'compact' }"
      textStyle="2xl"
      fontWeight="semibold"
    />
    <NumberFlow.Root
      :value="value / 10000"
      :formatOptions="{ style: 'percent', minimumFractionDigits: 1 }"
      textStyle="2xl"
      fontWeight="semibold"
    />
    <Button size="sm" variant="outline" @click="value = value === 1284.5 ? 6930.25 : 1284.5">Change the value</Button>
  </Stack>
</template>
