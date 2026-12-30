<script setup lang="ts">
import { Button } from "@isbatak/vue-ui/button"
import { NumberFlow } from "@isbatak/vue-ui/number-flow"
import { HStack, Stack } from "@isbatak/vue-ui/stack"
import { ref } from "vue"

const value = ref(24)
</script>

<template>
  <Stack gap="4" alignItems="center">
    <NumberFlow.Root :value="value" prefix="~" suffix=" min" textStyle="3xl" fontWeight="semibold" />
    <HStack gap="2">
      <Button size="sm" variant="outline" @click="value = Math.max(0, value - 7)">Sooner</Button>
      <Button size="sm" variant="outline" @click="value = value + 7">Later</Button>
    </HStack>
  </Stack>
</template>
