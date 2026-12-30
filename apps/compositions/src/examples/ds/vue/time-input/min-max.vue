<script setup lang="ts">
import { TimeInput } from "@isbatak/vue-ui/time-input"
</script>

<template>
  <TimeInput.Root min="09:00" max="17:00" :hourCycle="24" defaultValue="09:30" maxW="xs">
    <TimeInput.Label>Opening hours</TimeInput.Label>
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
