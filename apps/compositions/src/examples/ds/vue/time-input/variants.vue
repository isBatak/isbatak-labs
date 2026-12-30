<script setup lang="ts">
import { Stack } from "@isbatak/vue-ui/stack"
import { TimeInput } from "@isbatak/vue-ui/time-input"
</script>

<template>
  <Stack gap="4" w="full" maxW="xs">
    <TimeInput.Root variant="outline" defaultValue="09:30">
      <TimeInput.Label>variant outline</TimeInput.Label>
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
    <TimeInput.Root variant="subtle" defaultValue="09:30">
      <TimeInput.Label>variant subtle</TimeInput.Label>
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
    <TimeInput.Root variant="plain" defaultValue="09:30">
      <TimeInput.Label>variant plain</TimeInput.Label>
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
    <TimeInput.Root variant="flushed" defaultValue="09:30">
      <TimeInput.Label>variant flushed</TimeInput.Label>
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
