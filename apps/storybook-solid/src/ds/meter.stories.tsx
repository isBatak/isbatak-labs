import type { Meta, StoryObj } from "storybook-solidjs-vite"
import { MeterDemo } from "@isbatak/compositions/ds/solid/meter/usage"
import { MeterFormatDemo } from "@isbatak/compositions/ds/solid/meter/format"
import { MeterShapesDemo } from "@isbatak/compositions/ds/solid/meter/shapes"
import { MeterSizesDemo } from "@isbatak/compositions/ds/solid/meter/sizes"
import { MeterThresholdsDemo } from "@isbatak/compositions/ds/solid/meter/thresholds"
import { MeterValueTextDemo } from "@isbatak/compositions/ds/solid/meter/value-text"
import { MeterVariantsDemo } from "@isbatak/compositions/ds/solid/meter/variants"
import { MeterVerticalDemo } from "@isbatak/compositions/ds/solid/meter/vertical"

const meta = {
  title: "DS/Meter",
} satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

export const Usage: Story = {
  render: () => <MeterDemo />,
}

export const Format: Story = {
  render: () => <MeterFormatDemo />,
}

export const Shapes: Story = {
  render: () => <MeterShapesDemo />,
}

export const Sizes: Story = {
  render: () => <MeterSizesDemo />,
}

export const Thresholds: Story = {
  render: () => <MeterThresholdsDemo />,
}

export const ValueText: Story = {
  render: () => <MeterValueTextDemo />,
}

export const Variants: Story = {
  render: () => <MeterVariantsDemo />,
}

export const Vertical: Story = {
  render: () => <MeterVerticalDemo />,
}
