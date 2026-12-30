import type { Meta, StoryObj } from "storybook-solidjs-vite"
import { ToolbarDemo } from "@isbatak/compositions/ds/solid/toolbar/usage"
import { ToolbarDisabledDemo } from "@isbatak/compositions/ds/solid/toolbar/disabled"
import { ToolbarSizesDemo } from "@isbatak/compositions/ds/solid/toolbar/sizes"
import { ToolbarVariantsDemo } from "@isbatak/compositions/ds/solid/toolbar/variants"
import { ToolbarVerticalDemo } from "@isbatak/compositions/ds/solid/toolbar/vertical"
import { ToolbarWithInputDemo } from "@isbatak/compositions/ds/solid/toolbar/with-input"
import { ToolbarWithMenuDemo } from "@isbatak/compositions/ds/solid/toolbar/with-menu"
import { ToolbarWithToggleGroupDemo } from "@isbatak/compositions/ds/solid/toolbar/with-toggle-group"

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
