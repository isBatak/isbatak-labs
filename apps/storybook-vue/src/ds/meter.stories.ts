import type { Meta, StoryObj } from "@storybook/vue3-vite"
import { h } from "vue"
import MeterDemo from "@isbatak/compositions/ds/vue/meter/usage"
import MeterFormatDemo from "@isbatak/compositions/ds/vue/meter/format"
import MeterShapesDemo from "@isbatak/compositions/ds/vue/meter/shapes"
import MeterSizesDemo from "@isbatak/compositions/ds/vue/meter/sizes"
import MeterThresholdsDemo from "@isbatak/compositions/ds/vue/meter/thresholds"
import MeterValueTextDemo from "@isbatak/compositions/ds/vue/meter/value-text"
import MeterVariantsDemo from "@isbatak/compositions/ds/vue/meter/variants"
import MeterVerticalDemo from "@isbatak/compositions/ds/vue/meter/vertical"

const meta = {
  title: "DS/Meter",
} satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

export const Usage: Story = {
  render: () => ({ setup: () => () => h(MeterDemo) }),
}

export const Format: Story = {
  render: () => ({ setup: () => () => h(MeterFormatDemo) }),
}

export const Shapes: Story = {
  render: () => ({ setup: () => () => h(MeterShapesDemo) }),
}

export const Sizes: Story = {
  render: () => ({ setup: () => () => h(MeterSizesDemo) }),
}

export const Thresholds: Story = {
  render: () => ({ setup: () => () => h(MeterThresholdsDemo) }),
}

export const ValueText: Story = {
  render: () => ({ setup: () => () => h(MeterValueTextDemo) }),
}

export const Variants: Story = {
  render: () => ({ setup: () => () => h(MeterVariantsDemo) }),
}

export const Vertical: Story = {
  render: () => ({ setup: () => () => h(MeterVerticalDemo) }),
}
