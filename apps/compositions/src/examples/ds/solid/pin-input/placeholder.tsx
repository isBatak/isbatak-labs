import { PinInput } from "@isbatak/solid-ui/pin-input"

export function PinInputPlaceholderDemo() {
  return (
    <PinInput.Root count={4}>
      <PinInput.HiddenInput />
      <PinInput.Label>Verification code</PinInput.Label>
      <PinInput.Control>
        <PinInput.Input placeholder="○" index={0} />
        <PinInput.Input placeholder="○" index={1} />
        <PinInput.Input placeholder="○" index={2} />
        <PinInput.Input placeholder="○" index={3} />
      </PinInput.Control>
    </PinInput.Root>
  )
}
