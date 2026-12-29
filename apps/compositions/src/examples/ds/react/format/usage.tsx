import { Format } from "@isbatak/react-ui/format"
import { Text } from "@isbatak/react-ui/text"
import { VStack } from "@isbatak/react-ui/stack"

export function FormatDemo() {
  return (
    <VStack gap="2" alignItems="flex-start">
      <Text>
        <Format.Number value={1234567.891} />
      </Text>
      <Text>
        <Format.Number value={1234.5} formatStyle="currency" formatCurrency="USD" />
      </Text>
      <Text>
        <Format.Number value={0.145} formatStyle="percent" formatMaximumFractionDigits={1} />
      </Text>
      <Text>
        <Format.Number value={1234567} formatNotation="compact" formatCompactDisplay="short" />
      </Text>
    </VStack>
  )
}
