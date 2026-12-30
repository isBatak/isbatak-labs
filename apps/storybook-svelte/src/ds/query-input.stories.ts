import type { Meta, StoryObj } from "@storybook/svelte-vite"
import QueryInputDemo from "@isbatak/compositions/ds/svelte/query-input/usage"
import QueryInputDisabledDemo from "@isbatak/compositions/ds/svelte/query-input/disabled"
import QueryInputFilterListDemo from "@isbatak/compositions/ds/svelte/query-input/filter-list"
import QueryInputSizesDemo from "@isbatak/compositions/ds/svelte/query-input/sizes"
import QueryInputValidationDemo from "@isbatak/compositions/ds/svelte/query-input/validation"
import QueryInputVariantsDemo from "@isbatak/compositions/ds/svelte/query-input/variants"

const meta = {
  title: "DS/Query input",
} satisfies Meta

export default meta

export const Usage: StoryObj<typeof QueryInputDemo> = {
  render: () => ({ Component: QueryInputDemo }),
}

export const Disabled: StoryObj<typeof QueryInputDisabledDemo> = {
  render: () => ({ Component: QueryInputDisabledDemo }),
}

export const FilterList: StoryObj<typeof QueryInputFilterListDemo> = {
  render: () => ({ Component: QueryInputFilterListDemo }),
}

export const Sizes: StoryObj<typeof QueryInputSizesDemo> = {
  render: () => ({ Component: QueryInputSizesDemo }),
}

export const Validation: StoryObj<typeof QueryInputValidationDemo> = {
  render: () => ({ Component: QueryInputValidationDemo }),
}

export const Variants: StoryObj<typeof QueryInputVariantsDemo> = {
  render: () => ({ Component: QueryInputVariantsDemo }),
}
