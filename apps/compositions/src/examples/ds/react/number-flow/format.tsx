import { Button } from "@isbatak/react-ui/button"
import { NumberFlow } from "@isbatak/react-ui/number-flow"
import { Stack } from "@isbatak/react-ui/stack"
import { useState } from "react"

export function NumberFlowFormatDemo() {
  const [value, setValue] = useState(1284.5)

  return (
    <Stack gap="3" alignItems="center">
      <NumberFlow.Root
        value={value}
        formatOptions={{ style: "currency", currency: "EUR" }}
        textStyle="2xl"
        fontWeight="semibold"
      />
      <NumberFlow.Root
        value={value * 1000}
        formatOptions={{ notation: "compact" }}
        textStyle="2xl"
        fontWeight="semibold"
      />
      <NumberFlow.Root
        value={value / 10000}
        formatOptions={{ style: "percent", minimumFractionDigits: 1 }}
        textStyle="2xl"
        fontWeight="semibold"
      />
      <Button size="sm" variant="outline" onClick={() => setValue(value === 1284.5 ? 6930.25 : 1284.5)}>
        Change the value
      </Button>
    </Stack>
  )
}
