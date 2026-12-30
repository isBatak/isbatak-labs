import type { Meta, StoryObj } from "@storybook/vue3-vite"
import { h } from "vue"
import ToolbarDemo from "@isbatak/compositions/ds/vue/toolbar/usage"
import ToolbarDisabledDemo from "@isbatak/compositions/ds/vue/toolbar/disabled"
import ToolbarSizesDemo from "@isbatak/compositions/ds/vue/toolbar/sizes"
import ToolbarVariantsDemo from "@isbatak/compositions/ds/vue/toolbar/variants"
import ToolbarVerticalDemo from "@isbatak/compositions/ds/vue/toolbar/vertical"
import ToolbarWithInputDemo from "@isbatak/compositions/ds/vue/toolbar/with-input"
import ToolbarWithMenuDemo from "@isbatak/compositions/ds/vue/toolbar/with-menu"
import ToolbarWithToggleGroupDemo from "@isbatak/compositions/ds/vue/toolbar/with-toggle-group"

const meta = {
  title: "DS/Toolbar",
} satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

export const Usage: Story = {
  render: () => ({ setup: () => () => h(ToolbarDemo) }),
}

export const Disabled: Story = {
  render: () => ({ setup: () => () => h(ToolbarDisabledDemo) }),
}

export const Sizes: Story = {
  render: () => ({ setup: () => () => h(ToolbarSizesDemo) }),
}

export const Variants: Story = {
  render: () => ({ setup: () => () => h(ToolbarVariantsDemo) }),
}

export const Vertical: Story = {
  render: () => ({ setup: () => () => h(ToolbarVerticalDemo) }),
}

export const WithInput: Story = {
  render: () => ({ setup: () => () => h(ToolbarWithInputDemo) }),
}

export const WithMenu: Story = {
  render: () => ({ setup: () => () => h(ToolbarWithMenuDemo) }),
}

export const WithToggleGroup: Story = {
  render: () => ({ setup: () => () => h(ToolbarWithToggleGroupDemo) }),
}
