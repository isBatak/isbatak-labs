import type { Meta, StoryObj } from "@storybook/vue3-vite"
import { h } from "vue"
import QueryInputDemo from "@isbatak/compositions/ds/vue/query-input/usage"
import QueryInputDisabledDemo from "@isbatak/compositions/ds/vue/query-input/disabled"
import QueryInputFilterListDemo from "@isbatak/compositions/ds/vue/query-input/filter-list"
import QueryInputSizesDemo from "@isbatak/compositions/ds/vue/query-input/sizes"
import QueryInputValidationDemo from "@isbatak/compositions/ds/vue/query-input/validation"
import QueryInputVariantsDemo from "@isbatak/compositions/ds/vue/query-input/variants"

const meta = {
  title: "DS/Query input",
} satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

export const Usage: Story = {
  render: () => ({ setup: () => () => h(QueryInputDemo) }),
}

export const Disabled: Story = {
  render: () => ({ setup: () => () => h(QueryInputDisabledDemo) }),
}

export const FilterList: Story = {
  render: () => ({ setup: () => () => h(QueryInputFilterListDemo) }),
}

export const Sizes: Story = {
  render: () => ({ setup: () => () => h(QueryInputSizesDemo) }),
}

export const Validation: Story = {
  render: () => ({ setup: () => () => h(QueryInputValidationDemo) }),
}

export const Variants: Story = {
  render: () => ({ setup: () => () => h(QueryInputVariantsDemo) }),
}
