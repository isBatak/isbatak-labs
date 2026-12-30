<script setup lang="ts">
import { Meter } from "@isbatak/vue-ui/meter"
</script>

<template>
  <Meter.Root :value="170" :max="250" :formatOptions="{ style: 'unit', unit: 'gigabyte' }" maxW="xs">
    <Meter.Label>Storage used</Meter.Label>
    <Meter.ValueText />
    <Meter.Track>
      <Meter.Indicator />
    </Meter.Track>
  </Meter.Root>
</template>
