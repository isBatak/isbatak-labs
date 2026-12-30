<script setup lang="ts">
import { Stack } from "@isbatak/vue-ui/stack"
import { Text } from "@isbatak/vue-ui/text"
import { TimeInput } from "@isbatak/vue-ui/time-input"
import { ref } from "vue"

const value = ref("09:30")
</script>

<template>
  <Stack gap="3" w="full" maxW="xs">
    <TimeInput.Root v-model="value">
      <TimeInput.Label>Time</TimeInput.Label>
      <TimeInput.Control>
        <TimeInput.SegmentGroup>
          <TimeInput.Segments />
        </TimeInput.SegmentGroup>
        <TimeInput.IndicatorGroup>
          <TimeInput.ClearTrigger />
          <TimeInput.Trigger />
        </TimeInput.IndicatorGroup>
      </TimeInput.Control>
      <Teleport to="body">
        <TimeInput.Positioner>
          <TimeInput.Content />
        </TimeInput.Positioner>
      </Teleport>
      <TimeInput.HiddenInput />
    </TimeInput.Root>
    <Text textStyle="sm" color="fg.muted">Value: {{ value || "none" }}</Text>
  </Stack>
</template>
