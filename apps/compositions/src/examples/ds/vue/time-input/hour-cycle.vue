<script setup lang="ts">
import { Stack } from "@isbatak/vue-ui/stack"
import { TimeInput } from "@isbatak/vue-ui/time-input"
</script>

<template>
  <Stack gap="4" w="full" maxW="xs">
    <TimeInput.Root :hourCycle="12" defaultValue="17:45">
      <TimeInput.Label>12-hour</TimeInput.Label>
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
    <TimeInput.Root :hourCycle="24" defaultValue="17:45">
      <TimeInput.Label>24-hour</TimeInput.Label>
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
  </Stack>
</template>
