import { createListCollection, ScrollPicker } from "@isbatak/react-ui/scroll-picker"
import { HStack } from "@isbatak/react-ui/stack"

const hours = createListCollection({ items: Array.from({ length: 24 }, (_, hour) => String(hour).padStart(2, "0")) })
const minutes = createListCollection({ items: ["00", "15", "30", "45"] })

export function ScrollPickerColumnsDemo() {
  return (
    <HStack gap="2" w="full" maxW="48">
      <ScrollPicker.Root collection={hours} defaultValue="09">
        <ScrollPicker.Label>Hours</ScrollPicker.Label>
        <ScrollPicker.Control>
          <ScrollPicker.Indicator />
          <ScrollPicker.Viewport />
        </ScrollPicker.Control>
        <ScrollPicker.HiddenInput />
      </ScrollPicker.Root>
      <ScrollPicker.Root collection={minutes} defaultValue="30">
        <ScrollPicker.Label>Minutes</ScrollPicker.Label>
        <ScrollPicker.Control>
          <ScrollPicker.Indicator />
          <ScrollPicker.Viewport />
        </ScrollPicker.Control>
        <ScrollPicker.HiddenInput />
      </ScrollPicker.Root>
    </HStack>
  )
}
