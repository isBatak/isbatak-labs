import type { Meta, StoryObj } from "@storybook/svelte-vite"
import NumberFlowDemo from "@isbatak/compositions/ds/svelte/number-flow/usage"
import NumberFlowFormatDemo from "@isbatak/compositions/ds/svelte/number-flow/format"
import NumberFlowPrefixSuffixDemo from "@isbatak/compositions/ds/svelte/number-flow/prefix-suffix"
import NumberFlowSpinModeDemo from "@isbatak/compositions/ds/svelte/number-flow/spin-mode"

const meta = {
  title: "DS/Number flow",
} satisfies Meta

export default meta

export const Usage: StoryObj<typeof NumberFlowDemo> = {
  render: () => ({ Component: NumberFlowDemo }),
}

export const Format: StoryObj<typeof NumberFlowFormatDemo> = {
  render: () => ({ Component: NumberFlowFormatDemo }),
}

export const PrefixSuffix: StoryObj<typeof NumberFlowPrefixSuffixDemo> = {
  render: () => ({ Component: NumberFlowPrefixSuffixDemo }),
}

export const SpinMode: StoryObj<typeof NumberFlowSpinModeDemo> = {
  render: () => ({ Component: NumberFlowSpinModeDemo }),
}
