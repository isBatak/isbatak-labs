import { createListCollection, ScrollPicker } from "@isbatak/solid-ui/scroll-picker"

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

export function ScrollPickerVisibleCountDemo() {
  return (
    <ScrollPicker.Root collection={months} visibleCount={3} defaultValue="April" maxW="48">
      <ScrollPicker.Label>Month</ScrollPicker.Label>
      <ScrollPicker.Control>
        <ScrollPicker.Indicator />
        <ScrollPicker.Viewport />
      </ScrollPicker.Control>
      <ScrollPicker.HiddenInput />
    </ScrollPicker.Root>
  )
}
