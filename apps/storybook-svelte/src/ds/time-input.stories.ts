import type { Meta, StoryObj } from "@storybook/svelte-vite"
import TimeInputDemo from "@isbatak/compositions/ds/svelte/time-input/usage"
import TimeInputControlledDemo from "@isbatak/compositions/ds/svelte/time-input/controlled"
import TimeInputDisabledDemo from "@isbatak/compositions/ds/svelte/time-input/disabled"
import TimeInputHourCycleDemo from "@isbatak/compositions/ds/svelte/time-input/hour-cycle"
import TimeInputInvalidDemo from "@isbatak/compositions/ds/svelte/time-input/invalid"
import TimeInputLocaleDemo from "@isbatak/compositions/ds/svelte/time-input/locale"
import TimeInputMinMaxDemo from "@isbatak/compositions/ds/svelte/time-input/min-max"
import TimeInputMinuteStepDemo from "@isbatak/compositions/ds/svelte/time-input/minute-step"
import TimeInputSecondsDemo from "@isbatak/compositions/ds/svelte/time-input/seconds"
import TimeInputSizesDemo from "@isbatak/compositions/ds/svelte/time-input/sizes"
import TimeInputVariantsDemo from "@isbatak/compositions/ds/svelte/time-input/variants"

const meta = {
  title: "DS/Time input",
} satisfies Meta

export default meta

export const Usage: StoryObj<typeof TimeInputDemo> = {
  render: () => ({ Component: TimeInputDemo }),
}

export const Controlled: StoryObj<typeof TimeInputControlledDemo> = {
  render: () => ({ Component: TimeInputControlledDemo }),
}

export const Disabled: StoryObj<typeof TimeInputDisabledDemo> = {
  render: () => ({ Component: TimeInputDisabledDemo }),
}

export const HourCycle: StoryObj<typeof TimeInputHourCycleDemo> = {
  render: () => ({ Component: TimeInputHourCycleDemo }),
}

export const Invalid: StoryObj<typeof TimeInputInvalidDemo> = {
  render: () => ({ Component: TimeInputInvalidDemo }),
}

export const Locale: StoryObj<typeof TimeInputLocaleDemo> = {
  render: () => ({ Component: TimeInputLocaleDemo }),
}

export const MinMax: StoryObj<typeof TimeInputMinMaxDemo> = {
  render: () => ({ Component: TimeInputMinMaxDemo }),
}

export const MinuteStep: StoryObj<typeof TimeInputMinuteStepDemo> = {
  render: () => ({ Component: TimeInputMinuteStepDemo }),
}

export const Seconds: StoryObj<typeof TimeInputSecondsDemo> = {
  render: () => ({ Component: TimeInputSecondsDemo }),
}

export const Sizes: StoryObj<typeof TimeInputSizesDemo> = {
  render: () => ({ Component: TimeInputSizesDemo }),
}

export const Variants: StoryObj<typeof TimeInputVariantsDemo> = {
  render: () => ({ Component: TimeInputVariantsDemo }),
}
