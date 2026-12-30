import type { Meta, StoryObj } from "storybook-solidjs-vite"
import { QueryInputDemo } from "@isbatak/compositions/ds/solid/query-input/usage"
import { QueryInputDisabledDemo } from "@isbatak/compositions/ds/solid/query-input/disabled"
import { QueryInputFilterListDemo } from "@isbatak/compositions/ds/solid/query-input/filter-list"
import { QueryInputSizesDemo } from "@isbatak/compositions/ds/solid/query-input/sizes"
import { QueryInputValidationDemo } from "@isbatak/compositions/ds/solid/query-input/validation"
import { QueryInputVariantsDemo } from "@isbatak/compositions/ds/solid/query-input/variants"

const meta = {
  title: "DS/Query input",
} satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

export const Usage: Story = {
  render: () => <QueryInputDemo />,
}

export const Disabled: Story = {
  render: () => <QueryInputDisabledDemo />,
}

export const FilterList: Story = {
  render: () => <QueryInputFilterListDemo />,
}

export const Sizes: Story = {
  render: () => <QueryInputSizesDemo />,
}

export const Validation: Story = {
  render: () => <QueryInputValidationDemo />,
}

export const Variants: Story = {
  render: () => <QueryInputVariantsDemo />,
}
