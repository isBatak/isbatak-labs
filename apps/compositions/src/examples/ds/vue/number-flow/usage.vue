<script setup lang="ts">
import { Button } from "@isbatak/vue-ui/button"
import { NumberFlow } from "@isbatak/vue-ui/number-flow"
import { HStack, Stack } from "@isbatak/vue-ui/stack"
import { ref } from "vue"

const value = ref(1240)
</script>

<template>
  <Stack gap="4" alignItems="center">
    <NumberFlow.Root :value="value" textStyle="4xl" fontWeight="semibold" />
    <HStack gap="2">
      <Button size="sm" variant="outline" @click="value = value - 85">Remove 85</Button>
      <Button size="sm" variant="outline" @click="value = value + 85">Add 85</Button>
    </HStack>
  </Stack>
</template>
