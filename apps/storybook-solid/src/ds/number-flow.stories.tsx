import type { Meta, StoryObj } from "storybook-solidjs-vite"
import { NumberFlowDemo } from "@isbatak/compositions/ds/solid/number-flow/usage"
import { NumberFlowFormatDemo } from "@isbatak/compositions/ds/solid/number-flow/format"
import { NumberFlowPrefixSuffixDemo } from "@isbatak/compositions/ds/solid/number-flow/prefix-suffix"
import { NumberFlowSpinModeDemo } from "@isbatak/compositions/ds/solid/number-flow/spin-mode"

const meta = {
  title: "DS/Number flow",
} satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

export const Usage: Story = {
  render: () => <NumberFlowDemo />,
}

export const Format: Story = {
  render: () => <NumberFlowFormatDemo />,
}

export const PrefixSuffix: Story = {
  render: () => <NumberFlowPrefixSuffixDemo />,
}

export const SpinMode: Story = {
  render: () => <NumberFlowSpinModeDemo />,
}
