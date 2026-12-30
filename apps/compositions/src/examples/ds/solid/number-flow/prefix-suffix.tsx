import { Button } from "@isbatak/solid-ui/button"
import { NumberFlow } from "@isbatak/solid-ui/number-flow"
import { HStack, Stack } from "@isbatak/solid-ui/stack"
import { createSignal } from "solid-js"

export function NumberFlowPrefixSuffixDemo() {
  const [value, setValue] = createSignal(24)

  return (
    <Stack gap="4" alignItems="center">
      <NumberFlow.Root value={value()} prefix="~" suffix=" min" textStyle="3xl" fontWeight="semibold" />
      <HStack gap="2">
        <Button size="sm" variant="outline" onClick={() => setValue(Math.max(0, value() - 7))}>
          Sooner
        </Button>
        <Button size="sm" variant="outline" onClick={() => setValue(value() + 7)}>
          Later
        </Button>
      </HStack>
    </Stack>
  )
}
