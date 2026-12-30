<script setup lang="ts">
import { TimeInput } from "@isbatak/vue-ui/time-input"
</script>

<template>
  <TimeInput.Root :disabled="true" defaultValue="09:30" maxW="xs">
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
</template>
