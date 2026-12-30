import type { Meta, StoryObj } from "@storybook/react-vite"
import { AutocompleteDemo } from "@isbatak/compositions/ds/react/autocomplete/usage"
import { AutocompleteAutoHighlightDemo } from "@isbatak/compositions/ds/react/autocomplete/auto-highlight"
import { AutocompleteDisabledDemo } from "@isbatak/compositions/ds/react/autocomplete/disabled"
import { AutocompleteInlineCompletionDemo } from "@isbatak/compositions/ds/react/autocomplete/inline-completion"
import { AutocompleteInvalidDemo } from "@isbatak/compositions/ds/react/autocomplete/invalid"
import { AutocompleteOpenOnClickDemo } from "@isbatak/compositions/ds/react/autocomplete/open-on-click"
import { AutocompleteOptionGroupDemo } from "@isbatak/compositions/ds/react/autocomplete/option-group"
import { AutocompleteSizesDemo } from "@isbatak/compositions/ds/react/autocomplete/sizes"
import { AutocompleteVariantsDemo } from "@isbatak/compositions/ds/react/autocomplete/variants"

const meta = {
  title: "DS/Autocomplete",
} satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

export const Usage: Story = {
  render: () => <AutocompleteDemo />,
}

export const AutoHighlight: Story = {
  render: () => <AutocompleteAutoHighlightDemo />,
}

export const Disabled: Story = {
  render: () => <AutocompleteDisabledDemo />,
}

export const InlineCompletion: Story = {
  render: () => <AutocompleteInlineCompletionDemo />,
}

export const Invalid: Story = {
  render: () => <AutocompleteInvalidDemo />,
}

export const OpenOnClick: Story = {
  render: () => <AutocompleteOpenOnClickDemo />,
}

export const OptionGroup: Story = {
  render: () => <AutocompleteOptionGroupDemo />,
}

export const Sizes: Story = {
  render: () => <AutocompleteSizesDemo />,
}

export const Variants: Story = {
  render: () => <AutocompleteVariantsDemo />,
}
