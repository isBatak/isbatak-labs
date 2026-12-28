<script lang="ts">
  import { PinInput } from "@isbatak/svelte-ui/pin-input"
</script>

<PinInput.Root count={4}>
  <PinInput.HiddenInput />
  <PinInput.Label>Verification code</PinInput.Label>
  <PinInput.Control>
    <PinInput.Input index={0} placeholder="○" />
    <PinInput.Input index={1} placeholder="○" />
    <PinInput.Input index={2} placeholder="○" />
    <PinInput.Input index={3} placeholder="○" />
  </PinInput.Control>
</PinInput.Root>
