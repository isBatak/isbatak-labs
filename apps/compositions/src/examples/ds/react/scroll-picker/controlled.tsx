import { Button } from "@isbatak/react-ui/button"
import { createListCollection, ScrollPicker } from "@isbatak/react-ui/scroll-picker"
import { Stack } from "@isbatak/react-ui/stack"
import { Text } from "@isbatak/react-ui/text"
import { useState } from "react"

const months = createListCollection({
  items: [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ],
})

export function ScrollPickerControlledDemo() {
  const [value, setValue] = useState<string | null>("April")

  return (
    <Stack gap="3" w="full" maxW="48">
      <ScrollPicker.Root collection={months} value={value} onValueChange={(details) => setValue(details.value)}>
        <ScrollPicker.Label>Month</ScrollPicker.Label>
        <ScrollPicker.Control>
          <ScrollPicker.Indicator />
          <ScrollPicker.Viewport />
        </ScrollPicker.Control>
        <ScrollPicker.HiddenInput />
      </ScrollPicker.Root>
      <Text textStyle="sm" color="fg.muted">
        Selected: {value ?? "none"}
      </Text>
      <Button size="sm" variant="outline" onClick={() => setValue("December")}>
        Go to December
      </Button>
    </Stack>
  )
}
