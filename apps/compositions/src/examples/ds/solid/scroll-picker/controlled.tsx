import { Button } from "@isbatak/solid-ui/button"
import { createListCollection, ScrollPicker } from "@isbatak/solid-ui/scroll-picker"
import { Stack } from "@isbatak/solid-ui/stack"
import { Text } from "@isbatak/solid-ui/text"
import { createSignal } from "solid-js"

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
  const [value, setValue] = createSignal<string | null>("April")

  return (
    <Stack gap="3" w="full" maxW="48">
      <ScrollPicker.Root collection={months} value={value()} onValueChange={(details) => setValue(details.value)}>
        <ScrollPicker.Label>Month</ScrollPicker.Label>
        <ScrollPicker.Control>
          <ScrollPicker.Indicator />
          <ScrollPicker.Viewport />
        </ScrollPicker.Control>
        <ScrollPicker.HiddenInput />
      </ScrollPicker.Root>
      <Text textStyle="sm" color="fg.muted">
        Selected: {value() ?? "none"}
      </Text>
      <Button size="sm" variant="outline" onClick={() => setValue("December")}>
        Go to December
      </Button>
    </Stack>
  )
}
