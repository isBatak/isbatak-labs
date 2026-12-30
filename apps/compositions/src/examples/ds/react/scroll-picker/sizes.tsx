import { createListCollection, ScrollPicker } from "@isbatak/react-ui/scroll-picker"
import { HStack } from "@isbatak/react-ui/stack"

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

export function ScrollPickerSizesDemo() {
  return (
    <HStack gap="6" w="full" maxW="xl" alignItems="flex-start">
      <ScrollPicker.Root collection={months} size="sm" defaultValue="April">
        <ScrollPicker.Label>size sm</ScrollPicker.Label>
        <ScrollPicker.Control>
          <ScrollPicker.Indicator />
          <ScrollPicker.Viewport />
        </ScrollPicker.Control>
        <ScrollPicker.HiddenInput />
      </ScrollPicker.Root>
      <ScrollPicker.Root collection={months} size="md" defaultValue="April">
        <ScrollPicker.Label>size md</ScrollPicker.Label>
        <ScrollPicker.Control>
          <ScrollPicker.Indicator />
          <ScrollPicker.Viewport />
        </ScrollPicker.Control>
        <ScrollPicker.HiddenInput />
      </ScrollPicker.Root>
      <ScrollPicker.Root collection={months} size="lg" defaultValue="April">
        <ScrollPicker.Label>size lg</ScrollPicker.Label>
        <ScrollPicker.Control>
          <ScrollPicker.Indicator />
          <ScrollPicker.Viewport />
        </ScrollPicker.Control>
        <ScrollPicker.HiddenInput />
      </ScrollPicker.Root>
    </HStack>
  )
}
