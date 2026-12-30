import type { Meta, StoryObj } from "@storybook/vue3-vite"
import { h } from "vue"
import AutocompleteDemo from "@isbatak/compositions/ds/vue/autocomplete/usage"
import AutocompleteAutoHighlightDemo from "@isbatak/compositions/ds/vue/autocomplete/auto-highlight"
import AutocompleteDisabledDemo from "@isbatak/compositions/ds/vue/autocomplete/disabled"
import AutocompleteInlineCompletionDemo from "@isbatak/compositions/ds/vue/autocomplete/inline-completion"
import AutocompleteInvalidDemo from "@isbatak/compositions/ds/vue/autocomplete/invalid"
import AutocompleteOpenOnClickDemo from "@isbatak/compositions/ds/vue/autocomplete/open-on-click"
import AutocompleteOptionGroupDemo from "@isbatak/compositions/ds/vue/autocomplete/option-group"
import AutocompleteSizesDemo from "@isbatak/compositions/ds/vue/autocomplete/sizes"
import AutocompleteVariantsDemo from "@isbatak/compositions/ds/vue/autocomplete/variants"

const meta = {
  title: "DS/Autocomplete",
} satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

export const Usage: Story = {
  render: () => ({ setup: () => () => h(AutocompleteDemo) }),
}

export const AutoHighlight: Story = {
  render: () => ({ setup: () => () => h(AutocompleteAutoHighlightDemo) }),
}

export const Disabled: Story = {
  render: () => ({ setup: () => () => h(AutocompleteDisabledDemo) }),
}

export const InlineCompletion: Story = {
  render: () => ({ setup: () => () => h(AutocompleteInlineCompletionDemo) }),
}

export const Invalid: Story = {
  render: () => ({ setup: () => () => h(AutocompleteInvalidDemo) }),
}

export const OpenOnClick: Story = {
  render: () => ({ setup: () => () => h(AutocompleteOpenOnClickDemo) }),
}

export const OptionGroup: Story = {
  render: () => ({ setup: () => () => h(AutocompleteOptionGroupDemo) }),
}

export const Sizes: Story = {
  render: () => ({ setup: () => () => h(AutocompleteSizesDemo) }),
}

export const Variants: Story = {
  render: () => ({ setup: () => () => h(AutocompleteVariantsDemo) }),
}
