import type { Meta, StoryObj } from "@storybook/svelte-vite"
import MeterDemo from "@isbatak/compositions/ds/svelte/meter/usage"
import MeterFormatDemo from "@isbatak/compositions/ds/svelte/meter/format"
import MeterShapesDemo from "@isbatak/compositions/ds/svelte/meter/shapes"
import MeterSizesDemo from "@isbatak/compositions/ds/svelte/meter/sizes"
import MeterThresholdsDemo from "@isbatak/compositions/ds/svelte/meter/thresholds"
import MeterValueTextDemo from "@isbatak/compositions/ds/svelte/meter/value-text"
import MeterVariantsDemo from "@isbatak/compositions/ds/svelte/meter/variants"
import MeterVerticalDemo from "@isbatak/compositions/ds/svelte/meter/vertical"

const meta = {
  title: "DS/Meter",
} satisfies Meta

export default meta

export const Usage: StoryObj<typeof MeterDemo> = {
  render: () => ({ Component: MeterDemo }),
}

export const Format: StoryObj<typeof MeterFormatDemo> = {
  render: () => ({ Component: MeterFormatDemo }),
}

export const Shapes: StoryObj<typeof MeterShapesDemo> = {
  render: () => ({ Component: MeterShapesDemo }),
}

export const Sizes: StoryObj<typeof MeterSizesDemo> = {
  render: () => ({ Component: MeterSizesDemo }),
}

export const Thresholds: StoryObj<typeof MeterThresholdsDemo> = {
  render: () => ({ Component: MeterThresholdsDemo }),
}

export const ValueText: StoryObj<typeof MeterValueTextDemo> = {
  render: () => ({ Component: MeterValueTextDemo }),
}

export const Variants: StoryObj<typeof MeterVariantsDemo> = {
  render: () => ({ Component: MeterVariantsDemo }),
}

export const Vertical: StoryObj<typeof MeterVerticalDemo> = {
  render: () => ({ Component: MeterVerticalDemo }),
}
