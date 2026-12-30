import type { Meta, StoryObj } from "@storybook/svelte-vite"
import ToolbarDemo from "@isbatak/compositions/ds/svelte/toolbar/usage"
import ToolbarDisabledDemo from "@isbatak/compositions/ds/svelte/toolbar/disabled"
import ToolbarSizesDemo from "@isbatak/compositions/ds/svelte/toolbar/sizes"
import ToolbarVariantsDemo from "@isbatak/compositions/ds/svelte/toolbar/variants"
import ToolbarVerticalDemo from "@isbatak/compositions/ds/svelte/toolbar/vertical"
import ToolbarWithInputDemo from "@isbatak/compositions/ds/svelte/toolbar/with-input"
import ToolbarWithMenuDemo from "@isbatak/compositions/ds/svelte/toolbar/with-menu"
import ToolbarWithToggleGroupDemo from "@isbatak/compositions/ds/svelte/toolbar/with-toggle-group"

const meta = {
  title: "DS/Toolbar",
} satisfies Meta

export default meta

export const Usage: StoryObj<typeof ToolbarDemo> = {
  render: () => ({ Component: ToolbarDemo }),
}

export const Disabled: StoryObj<typeof ToolbarDisabledDemo> = {
  render: () => ({ Component: ToolbarDisabledDemo }),
}

export const Sizes: StoryObj<typeof ToolbarSizesDemo> = {
  render: () => ({ Component: ToolbarSizesDemo }),
}

export const Variants: StoryObj<typeof ToolbarVariantsDemo> = {
  render: () => ({ Component: ToolbarVariantsDemo }),
}

export const Vertical: StoryObj<typeof ToolbarVerticalDemo> = {
  render: () => ({ Component: ToolbarVerticalDemo }),
}

export const WithInput: StoryObj<typeof ToolbarWithInputDemo> = {
  render: () => ({ Component: ToolbarWithInputDemo }),
}

export const WithMenu: StoryObj<typeof ToolbarWithMenuDemo> = {
  render: () => ({ Component: ToolbarWithMenuDemo }),
}

export const WithToggleGroup: StoryObj<typeof ToolbarWithToggleGroupDemo> = {
  render: () => ({ Component: ToolbarWithToggleGroupDemo }),
}
