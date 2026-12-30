import type { Meta, StoryObj } from "@storybook/vue3-vite"
import { h } from "vue"
import ScrollPickerDemo from "@isbatak/compositions/ds/vue/scroll-picker/usage"
import ScrollPickerColumnsDemo from "@isbatak/compositions/ds/vue/scroll-picker/columns"
import ScrollPickerControlledDemo from "@isbatak/compositions/ds/vue/scroll-picker/controlled"
import ScrollPickerDisabledDemo from "@isbatak/compositions/ds/vue/scroll-picker/disabled"
import ScrollPickerDisabledItemDemo from "@isbatak/compositions/ds/vue/scroll-picker/disabled-item"
import ScrollPickerSizesDemo from "@isbatak/compositions/ds/vue/scroll-picker/sizes"
import ScrollPickerVariantsDemo from "@isbatak/compositions/ds/vue/scroll-picker/variants"
import ScrollPickerVisibleCountDemo from "@isbatak/compositions/ds/vue/scroll-picker/visible-count"

const meta = {
  title: "DS/Scroll picker",
} satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

export const Usage: Story = {
  render: () => ({ setup: () => () => h(ScrollPickerDemo) }),
}

export const Columns: Story = {
  render: () => ({ setup: () => () => h(ScrollPickerColumnsDemo) }),
}

export const Controlled: Story = {
  render: () => ({ setup: () => () => h(ScrollPickerControlledDemo) }),
}

export const Disabled: Story = {
  render: () => ({ setup: () => () => h(ScrollPickerDisabledDemo) }),
}

export const DisabledItem: Story = {
  render: () => ({ setup: () => () => h(ScrollPickerDisabledItemDemo) }),
}

export const Sizes: Story = {
  render: () => ({ setup: () => () => h(ScrollPickerSizesDemo) }),
}

export const Variants: Story = {
  render: () => ({ setup: () => () => h(ScrollPickerVariantsDemo) }),
}

export const VisibleCount: Story = {
  render: () => ({ setup: () => () => h(ScrollPickerVisibleCountDemo) }),
}
