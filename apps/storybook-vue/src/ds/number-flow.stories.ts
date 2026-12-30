import type { Meta, StoryObj } from "@storybook/vue3-vite"
import { h } from "vue"
import NumberFlowDemo from "@isbatak/compositions/ds/vue/number-flow/usage"
import NumberFlowFormatDemo from "@isbatak/compositions/ds/vue/number-flow/format"
import NumberFlowPrefixSuffixDemo from "@isbatak/compositions/ds/vue/number-flow/prefix-suffix"
import NumberFlowSpinModeDemo from "@isbatak/compositions/ds/vue/number-flow/spin-mode"

const meta = {
  title: "DS/Number flow",
} satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

export const Usage: Story = {
  render: () => ({ setup: () => () => h(NumberFlowDemo) }),
}

export const Format: Story = {
  render: () => ({ setup: () => () => h(NumberFlowFormatDemo) }),
}

export const PrefixSuffix: Story = {
  render: () => ({ setup: () => () => h(NumberFlowPrefixSuffixDemo) }),
}

export const SpinMode: Story = {
  render: () => ({ setup: () => () => h(NumberFlowSpinModeDemo) }),
}
