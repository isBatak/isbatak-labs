import { Button } from "@isbatak/solid-ui/button"
import { NumberFlow } from "@isbatak/solid-ui/number-flow"
import { Stack } from "@isbatak/solid-ui/stack"
import { Text } from "@isbatak/solid-ui/text"
import { createSignal } from "solid-js"

export function NumberFlowSpinModeDemo() {
  const [value, setValue] = createSignal(128)

  return (
    <Stack gap="4" alignItems="center">
      <Stack gap="1" alignItems="center">
        <Text textStyle="sm" color="fg.muted">
          auto
        </Text>
        <NumberFlow.Root value={value()} textStyle="2xl" fontWeight="semibold" />
      </Stack>
      <Stack gap="1" alignItems="center">
        <Text textStyle="sm" color="fg.muted">
          continuous
        </Text>
        <NumberFlow.Root value={value()} spinMode="continuous" textStyle="2xl" fontWeight="semibold" />
      </Stack>
      <Button size="sm" variant="outline" onClick={() => setValue(value() === 128 ? 942 : 128)}>
        Change the value
      </Button>
    </Stack>
  )
}
