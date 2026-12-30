import type { Meta, StoryObj } from "storybook-solidjs-vite"
import { TimeInputDemo } from "@isbatak/compositions/ds/solid/time-input/usage"
import { TimeInputControlledDemo } from "@isbatak/compositions/ds/solid/time-input/controlled"
import { TimeInputDisabledDemo } from "@isbatak/compositions/ds/solid/time-input/disabled"
import { TimeInputHourCycleDemo } from "@isbatak/compositions/ds/solid/time-input/hour-cycle"
import { TimeInputInvalidDemo } from "@isbatak/compositions/ds/solid/time-input/invalid"
import { TimeInputLocaleDemo } from "@isbatak/compositions/ds/solid/time-input/locale"
import { TimeInputMinMaxDemo } from "@isbatak/compositions/ds/solid/time-input/min-max"
import { TimeInputMinuteStepDemo } from "@isbatak/compositions/ds/solid/time-input/minute-step"
import { TimeInputSecondsDemo } from "@isbatak/compositions/ds/solid/time-input/seconds"
import { TimeInputSizesDemo } from "@isbatak/compositions/ds/solid/time-input/sizes"
import { TimeInputVariantsDemo } from "@isbatak/compositions/ds/solid/time-input/variants"

const meta = {
  title: "DS/Time input",
} satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

export const Usage: Story = {
  render: () => <TimeInputDemo />,
}

export const Controlled: Story = {
  render: () => <TimeInputControlledDemo />,
}

export const Disabled: Story = {
  render: () => <TimeInputDisabledDemo />,
}

export const HourCycle: Story = {
  render: () => <TimeInputHourCycleDemo />,
}

export const Invalid: Story = {
  render: () => <TimeInputInvalidDemo />,
}

export const Locale: Story = {
  render: () => <TimeInputLocaleDemo />,
}

export const MinMax: Story = {
  render: () => <TimeInputMinMaxDemo />,
}

export const MinuteStep: Story = {
  render: () => <TimeInputMinuteStepDemo />,
}

export const Seconds: Story = {
  render: () => <TimeInputSecondsDemo />,
}

export const Sizes: Story = {
  render: () => <TimeInputSizesDemo />,
}

export const Variants: Story = {
  render: () => <TimeInputVariantsDemo />,
}
