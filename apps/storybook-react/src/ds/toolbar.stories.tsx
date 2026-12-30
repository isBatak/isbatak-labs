import type { Meta, StoryObj } from "@storybook/react-vite"
import { ToolbarDemo } from "@isbatak/compositions/ds/react/toolbar/usage"
import { ToolbarDisabledDemo } from "@isbatak/compositions/ds/react/toolbar/disabled"
import { ToolbarSizesDemo } from "@isbatak/compositions/ds/react/toolbar/sizes"
import { ToolbarVariantsDemo } from "@isbatak/compositions/ds/react/toolbar/variants"
import { ToolbarVerticalDemo } from "@isbatak/compositions/ds/react/toolbar/vertical"
import { ToolbarWithInputDemo } from "@isbatak/compositions/ds/react/toolbar/with-input"
import { ToolbarWithMenuDemo } from "@isbatak/compositions/ds/react/toolbar/with-menu"
import { ToolbarWithToggleGroupDemo } from "@isbatak/compositions/ds/react/toolbar/with-toggle-group"

const meta = {
  title: "DS/Toolbar",
} satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

export const Usage: Story = {
  render: () => <ToolbarDemo />,
}

export const Disabled: Story = {
  render: () => <ToolbarDisabledDemo />,
}

export const Sizes: Story = {
  render: () => <ToolbarSizesDemo />,
}

export const Variants: Story = {
  render: () => <ToolbarVariantsDemo />,
}

export const Vertical: Story = {
  render: () => <ToolbarVerticalDemo />,
}

export const WithInput: Story = {
  render: () => <ToolbarWithInputDemo />,
}

export const WithMenu: Story = {
  render: () => <ToolbarWithMenuDemo />,
}

export const WithToggleGroup: Story = {
  render: () => <ToolbarWithToggleGroupDemo />,
}
