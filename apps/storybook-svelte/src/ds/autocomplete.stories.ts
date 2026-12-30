import type { Meta, StoryObj } from "@storybook/svelte-vite"
import AutocompleteDemo from "@isbatak/compositions/ds/svelte/autocomplete/usage"
import AutocompleteAutoHighlightDemo from "@isbatak/compositions/ds/svelte/autocomplete/auto-highlight"
import AutocompleteDisabledDemo from "@isbatak/compositions/ds/svelte/autocomplete/disabled"
import AutocompleteInlineCompletionDemo from "@isbatak/compositions/ds/svelte/autocomplete/inline-completion"
import AutocompleteInvalidDemo from "@isbatak/compositions/ds/svelte/autocomplete/invalid"
import AutocompleteOpenOnClickDemo from "@isbatak/compositions/ds/svelte/autocomplete/open-on-click"
import AutocompleteOptionGroupDemo from "@isbatak/compositions/ds/svelte/autocomplete/option-group"
import AutocompleteSizesDemo from "@isbatak/compositions/ds/svelte/autocomplete/sizes"
import AutocompleteVariantsDemo from "@isbatak/compositions/ds/svelte/autocomplete/variants"

const meta = {
  title: "DS/Autocomplete",
} satisfies Meta

export default meta

export const Usage: StoryObj<typeof AutocompleteDemo> = {
  render: () => ({ Component: AutocompleteDemo }),
}

export const AutoHighlight: StoryObj<typeof AutocompleteAutoHighlightDemo> = {
  render: () => ({ Component: AutocompleteAutoHighlightDemo }),
}

export const Disabled: StoryObj<typeof AutocompleteDisabledDemo> = {
  render: () => ({ Component: AutocompleteDisabledDemo }),
}

export const InlineCompletion: StoryObj<typeof AutocompleteInlineCompletionDemo> = {
  render: () => ({ Component: AutocompleteInlineCompletionDemo }),
}

export const Invalid: StoryObj<typeof AutocompleteInvalidDemo> = {
  render: () => ({ Component: AutocompleteInvalidDemo }),
}

export const OpenOnClick: StoryObj<typeof AutocompleteOpenOnClickDemo> = {
  render: () => ({ Component: AutocompleteOpenOnClickDemo }),
}

export const OptionGroup: StoryObj<typeof AutocompleteOptionGroupDemo> = {
  render: () => ({ Component: AutocompleteOptionGroupDemo }),
}

export const Sizes: StoryObj<typeof AutocompleteSizesDemo> = {
  render: () => ({ Component: AutocompleteSizesDemo }),
}

export const Variants: StoryObj<typeof AutocompleteVariantsDemo> = {
  render: () => ({ Component: AutocompleteVariantsDemo }),
}
