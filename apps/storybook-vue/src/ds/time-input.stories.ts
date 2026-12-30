import type { Meta, StoryObj } from "@storybook/vue3-vite"
import { h } from "vue"
import TimeInputDemo from "@isbatak/compositions/ds/vue/time-input/usage"
import TimeInputControlledDemo from "@isbatak/compositions/ds/vue/time-input/controlled"
import TimeInputDisabledDemo from "@isbatak/compositions/ds/vue/time-input/disabled"
import TimeInputHourCycleDemo from "@isbatak/compositions/ds/vue/time-input/hour-cycle"
import TimeInputInvalidDemo from "@isbatak/compositions/ds/vue/time-input/invalid"
import TimeInputLocaleDemo from "@isbatak/compositions/ds/vue/time-input/locale"
import TimeInputMinMaxDemo from "@isbatak/compositions/ds/vue/time-input/min-max"
import TimeInputMinuteStepDemo from "@isbatak/compositions/ds/vue/time-input/minute-step"
import TimeInputSecondsDemo from "@isbatak/compositions/ds/vue/time-input/seconds"
import TimeInputSizesDemo from "@isbatak/compositions/ds/vue/time-input/sizes"
import TimeInputVariantsDemo from "@isbatak/compositions/ds/vue/time-input/variants"

const meta = {
  title: "DS/Time input",
} satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

export const Usage: Story = {
  render: () => ({ setup: () => () => h(TimeInputDemo) }),
}

export const Controlled: Story = {
  render: () => ({ setup: () => () => h(TimeInputControlledDemo) }),
}

export const Disabled: Story = {
  render: () => ({ setup: () => () => h(TimeInputDisabledDemo) }),
}

export const HourCycle: Story = {
  render: () => ({ setup: () => () => h(TimeInputHourCycleDemo) }),
}

export const Invalid: Story = {
  render: () => ({ setup: () => () => h(TimeInputInvalidDemo) }),
}

export const Locale: Story = {
  render: () => ({ setup: () => () => h(TimeInputLocaleDemo) }),
}

export const MinMax: Story = {
  render: () => ({ setup: () => () => h(TimeInputMinMaxDemo) }),
}

export const MinuteStep: Story = {
  render: () => ({ setup: () => () => h(TimeInputMinuteStepDemo) }),
}

export const Seconds: Story = {
  render: () => ({ setup: () => () => h(TimeInputSecondsDemo) }),
}

export const Sizes: Story = {
  render: () => ({ setup: () => () => h(TimeInputSizesDemo) }),
}

export const Variants: Story = {
  render: () => ({ setup: () => () => h(TimeInputVariantsDemo) }),
}
