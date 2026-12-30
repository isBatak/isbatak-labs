import type { Meta, StoryObj } from "@storybook/svelte-vite"
import ScrollPickerDemo from "@isbatak/compositions/ds/svelte/scroll-picker/usage"
import ScrollPickerColumnsDemo from "@isbatak/compositions/ds/svelte/scroll-picker/columns"
import ScrollPickerControlledDemo from "@isbatak/compositions/ds/svelte/scroll-picker/controlled"
import ScrollPickerDisabledDemo from "@isbatak/compositions/ds/svelte/scroll-picker/disabled"
import ScrollPickerDisabledItemDemo from "@isbatak/compositions/ds/svelte/scroll-picker/disabled-item"
import ScrollPickerSizesDemo from "@isbatak/compositions/ds/svelte/scroll-picker/sizes"
import ScrollPickerVariantsDemo from "@isbatak/compositions/ds/svelte/scroll-picker/variants"
import ScrollPickerVisibleCountDemo from "@isbatak/compositions/ds/svelte/scroll-picker/visible-count"

const meta = {
  title: "DS/Scroll picker",
} satisfies Meta

export default meta

export const Usage: StoryObj<typeof ScrollPickerDemo> = {
  render: () => ({ Component: ScrollPickerDemo }),
}

export const Columns: StoryObj<typeof ScrollPickerColumnsDemo> = {
  render: () => ({ Component: ScrollPickerColumnsDemo }),
}

export const Controlled: StoryObj<typeof ScrollPickerControlledDemo> = {
  render: () => ({ Component: ScrollPickerControlledDemo }),
}

export const Disabled: StoryObj<typeof ScrollPickerDisabledDemo> = {
  render: () => ({ Component: ScrollPickerDisabledDemo }),
}

export const DisabledItem: StoryObj<typeof ScrollPickerDisabledItemDemo> = {
  render: () => ({ Component: ScrollPickerDisabledItemDemo }),
}

export const Sizes: StoryObj<typeof ScrollPickerSizesDemo> = {
  render: () => ({ Component: ScrollPickerSizesDemo }),
}

export const Variants: StoryObj<typeof ScrollPickerVariantsDemo> = {
  render: () => ({ Component: ScrollPickerVariantsDemo }),
}

export const VisibleCount: StoryObj<typeof ScrollPickerVisibleCountDemo> = {
  render: () => ({ Component: ScrollPickerVisibleCountDemo }),
}
