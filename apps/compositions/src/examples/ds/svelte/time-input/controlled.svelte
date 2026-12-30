<script lang="ts">
  import { Portal } from "@isbatak/svelte-ui/portal"
  import { Stack } from "@isbatak/svelte-ui/stack"
  import { Text } from "@isbatak/svelte-ui/text"
  import { TimeInput } from "@isbatak/svelte-ui/time-input"

  let value = $state("09:30")
</script>

<Stack gap="3" w="full" maxW="xs">
  <TimeInput.Root bind:value>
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
    <Portal>
      <TimeInput.Positioner>
        <TimeInput.Content />
      </TimeInput.Positioner>
    </Portal>
    <TimeInput.HiddenInput />
  </TimeInput.Root>
  <Text textStyle="sm" color="fg.muted">Value: {value || "none"}</Text>
</Stack>
