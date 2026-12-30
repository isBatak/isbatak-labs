<script setup lang="ts">
import { Meter } from "@isbatak/vue-ui/meter"
import { Stack } from "@isbatak/vue-ui/stack"
</script>

<template>
  <Stack gap="5" w="full" maxW="xs">
    <Meter.Root variant="outline" :value="68">
      <Meter.Label>variant outline</Meter.Label>
      <Meter.ValueText />
      <Meter.Track>
        <Meter.Indicator />
      </Meter.Track>
    </Meter.Root>
    <Meter.Root variant="subtle" :value="68">
      <Meter.Label>variant subtle</Meter.Label>
      <Meter.ValueText />
      <Meter.Track>
        <Meter.Indicator />
      </Meter.Track>
    </Meter.Root>
  </Stack>
</template>
