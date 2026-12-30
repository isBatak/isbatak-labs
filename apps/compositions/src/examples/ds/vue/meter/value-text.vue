<script setup lang="ts">
import { Meter } from "@isbatak/vue-ui/meter"

const translations = {
  value: (details: { value: number; max: number }) => `${details.value} of ${details.max} seats taken`,
}
</script>

<template>
  <Meter.Root :value="18" :max="24" :translations="translations" maxW="xs">
    <Meter.Label>Workshop</Meter.Label>
    <Meter.ValueText />
    <Meter.Track>
      <Meter.Indicator />
    </Meter.Track>
  </Meter.Root>
</template>
