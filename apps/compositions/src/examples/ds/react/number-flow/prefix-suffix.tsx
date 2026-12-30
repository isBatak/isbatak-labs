import { Button } from "@isbatak/react-ui/button"
import { NumberFlow } from "@isbatak/react-ui/number-flow"
import { HStack, Stack } from "@isbatak/react-ui/stack"
import { useState } from "react"

export function NumberFlowPrefixSuffixDemo() {
  const [value, setValue] = useState(24)

  return (
    <Stack gap="4" alignItems="center">
      <NumberFlow.Root value={value} prefix="~" suffix=" min" textStyle="3xl" fontWeight="semibold" />
      <HStack gap="2">
        <Button size="sm" variant="outline" onClick={() => setValue(Math.max(0, value - 7))}>
          Sooner
        </Button>
        <Button size="sm" variant="outline" onClick={() => setValue(value + 7)}>
          Later
        </Button>
      </HStack>
    </Stack>
  )
}
