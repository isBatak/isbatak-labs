import type { Meta, StoryObj } from "@storybook/svelte-vite"
import ItemDemo from "@isbatak/compositions/ds/svelte/item/usage"
import ItemVariantsDemo from "@isbatak/compositions/ds/svelte/item/variants"
import ItemSurfacesDemo from "@isbatak/compositions/ds/svelte/item/surfaces"
import ItemSizesDemo from "@isbatak/compositions/ds/svelte/item/sizes"
import ItemMediaDemo from "@isbatak/compositions/ds/svelte/item/media"
import ItemActionsDemo from "@isbatak/compositions/ds/svelte/item/actions"
import ItemGroupDemo from "@isbatak/compositions/ds/svelte/item/group"
import ItemHeaderFooterDemo from "@isbatak/compositions/ds/svelte/item/header-footer"
import ItemDisabledDemo from "@isbatak/compositions/ds/svelte/item/disabled"

const meta = {
  title: "DS/Item",
} satisfies Meta

export default meta

export const Usage: StoryObj<typeof ItemDemo> = {
  render: () => ({ Component: ItemDemo }),
}

export const Variants: StoryObj<typeof ItemVariantsDemo> = {
  render: () => ({ Component: ItemVariantsDemo }),
}

export const Surfaces: StoryObj<typeof ItemSurfacesDemo> = {
  render: () => ({ Component: ItemSurfacesDemo }),
}

export const Sizes: StoryObj<typeof ItemSizesDemo> = {
  render: () => ({ Component: ItemSizesDemo }),
}

export const Media: StoryObj<typeof ItemMediaDemo> = {
  render: () => ({ Component: ItemMediaDemo }),
}

export const Actions: StoryObj<typeof ItemActionsDemo> = {
  render: () => ({ Component: ItemActionsDemo }),
}

export const Group: StoryObj<typeof ItemGroupDemo> = {
  render: () => ({ Component: ItemGroupDemo }),
}

export const HeaderFooter: StoryObj<typeof ItemHeaderFooterDemo> = {
  render: () => ({ Component: ItemHeaderFooterDemo }),
}

export const Disabled: StoryObj<typeof ItemDisabledDemo> = {
  render: () => ({ Component: ItemDisabledDemo }),
}
