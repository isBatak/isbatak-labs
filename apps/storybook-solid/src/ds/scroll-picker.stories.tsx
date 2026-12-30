import type { Meta, StoryObj } from "storybook-solidjs-vite"
import { ScrollPickerDemo } from "@isbatak/compositions/ds/solid/scroll-picker/usage"
import { ScrollPickerColumnsDemo } from "@isbatak/compositions/ds/solid/scroll-picker/columns"
import { ScrollPickerControlledDemo } from "@isbatak/compositions/ds/solid/scroll-picker/controlled"
import { ScrollPickerDisabledDemo } from "@isbatak/compositions/ds/solid/scroll-picker/disabled"
import { ScrollPickerDisabledItemDemo } from "@isbatak/compositions/ds/solid/scroll-picker/disabled-item"
import { ScrollPickerSizesDemo } from "@isbatak/compositions/ds/solid/scroll-picker/sizes"
import { ScrollPickerVariantsDemo } from "@isbatak/compositions/ds/solid/scroll-picker/variants"
import { ScrollPickerVisibleCountDemo } from "@isbatak/compositions/ds/solid/scroll-picker/visible-count"

const meta = {
  title: "DS/Scroll picker",
} satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

export const Usage: Story = {
  render: () => <ScrollPickerDemo />,
}

export const Columns: Story = {
  render: () => <ScrollPickerColumnsDemo />,
}

export const Controlled: Story = {
  render: () => <ScrollPickerControlledDemo />,
}

export const Disabled: Story = {
  render: () => <ScrollPickerDisabledDemo />,
}

export const DisabledItem: Story = {
  render: () => <ScrollPickerDisabledItemDemo />,
}

export const Sizes: Story = {
  render: () => <ScrollPickerSizesDemo />,
}

export const Variants: Story = {
  render: () => <ScrollPickerVariantsDemo />,
}

export const VisibleCount: Story = {
  render: () => <ScrollPickerVisibleCountDemo />,
}
