<script setup lang="ts">
import { Button } from "@isbatak/vue-ui/button"
import { NumberFlow } from "@isbatak/vue-ui/number-flow"
import { Stack } from "@isbatak/vue-ui/stack"
import { Text } from "@isbatak/vue-ui/text"
import { ref } from "vue"

const value = ref(128)
</script>

<template>
  <Stack gap="4" alignItems="center">
    <Stack gap="1" alignItems="center">
      <Text textStyle="sm" color="fg.muted">auto</Text>
      <NumberFlow.Root :value="value" textStyle="2xl" fontWeight="semibold" />
    </Stack>
    <Stack gap="1" alignItems="center">
      <Text textStyle="sm" color="fg.muted">continuous</Text>
      <NumberFlow.Root :value="value" spinMode="continuous" textStyle="2xl" fontWeight="semibold" />
    </Stack>
    <Button size="sm" variant="outline" @click="value = value === 128 ? 942 : 128">Change the value</Button>
  </Stack>
</template>
