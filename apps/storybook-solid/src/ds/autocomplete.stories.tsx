import type { Meta, StoryObj } from "storybook-solidjs-vite"
import { AutocompleteDemo } from "@isbatak/compositions/ds/solid/autocomplete/usage"
import { AutocompleteAutoHighlightDemo } from "@isbatak/compositions/ds/solid/autocomplete/auto-highlight"
import { AutocompleteDisabledDemo } from "@isbatak/compositions/ds/solid/autocomplete/disabled"
import { AutocompleteInlineCompletionDemo } from "@isbatak/compositions/ds/solid/autocomplete/inline-completion"
import { AutocompleteInvalidDemo } from "@isbatak/compositions/ds/solid/autocomplete/invalid"
import { AutocompleteOpenOnClickDemo } from "@isbatak/compositions/ds/solid/autocomplete/open-on-click"
import { AutocompleteOptionGroupDemo } from "@isbatak/compositions/ds/solid/autocomplete/option-group"
import { AutocompleteSizesDemo } from "@isbatak/compositions/ds/solid/autocomplete/sizes"
import { AutocompleteVariantsDemo } from "@isbatak/compositions/ds/solid/autocomplete/variants"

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
