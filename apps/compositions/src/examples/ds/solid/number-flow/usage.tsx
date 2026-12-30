import { Button } from "@isbatak/solid-ui/button"
import { NumberFlow } from "@isbatak/solid-ui/number-flow"
import { HStack, Stack } from "@isbatak/solid-ui/stack"
import { createSignal } from "solid-js"

export function NumberFlowDemo() {
  const [value, setValue] = createSignal(1240)

  return (
    <Stack gap="4" alignItems="center">
      <NumberFlow.Root value={value()} textStyle="4xl" fontWeight="semibold" />
      <HStack gap="2">
        <Button size="sm" variant="outline" onClick={() => setValue(value() - 85)}>
          Remove 85
        </Button>
        <Button size="sm" variant="outline" onClick={() => setValue(value() + 85)}>
          Add 85
        </Button>
      </HStack>
    </Stack>
  )
}
