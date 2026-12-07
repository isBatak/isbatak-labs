import type { Meta, StoryObj } from "@storybook/react-vite"
import { ColorContrastDemo } from "@isbatak/compositions/ds/react/color-contrast/usage"

const meta = {
  title: "DS/System/Color Contrast",
} satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

export const Usage: Story = {
  render: () => <ColorContrastDemo />,
}
