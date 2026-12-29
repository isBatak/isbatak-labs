import type { Meta, StoryObj } from "@storybook/vue3-vite"
import { h } from "vue"
import ItemDemo from "@isbatak/compositions/ds/vue/item/usage"
import ItemVariantsDemo from "@isbatak/compositions/ds/vue/item/variants"
import ItemSurfacesDemo from "@isbatak/compositions/ds/vue/item/surfaces"
import ItemSizesDemo from "@isbatak/compositions/ds/vue/item/sizes"
import ItemMediaDemo from "@isbatak/compositions/ds/vue/item/media"
import ItemActionsDemo from "@isbatak/compositions/ds/vue/item/actions"
import ItemGroupDemo from "@isbatak/compositions/ds/vue/item/group"
import ItemHeaderFooterDemo from "@isbatak/compositions/ds/vue/item/header-footer"
import ItemDisabledDemo from "@isbatak/compositions/ds/vue/item/disabled"

const meta = {
  title: "DS/Item",
} satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

export const Usage: Story = {
  render: () => ({ setup: () => () => h(ItemDemo) }),
}

export const Variants: Story = {
  render: () => ({ setup: () => () => h(ItemVariantsDemo) }),
}

export const Surfaces: Story = {
  render: () => ({ setup: () => () => h(ItemSurfacesDemo) }),
}

export const Sizes: Story = {
  render: () => ({ setup: () => () => h(ItemSizesDemo) }),
}

export const Media: Story = {
  render: () => ({ setup: () => () => h(ItemMediaDemo) }),
}

export const Actions: Story = {
  render: () => ({ setup: () => () => h(ItemActionsDemo) }),
}

export const Group: Story = {
  render: () => ({ setup: () => () => h(ItemGroupDemo) }),
}

export const HeaderFooter: Story = {
  render: () => ({ setup: () => () => h(ItemHeaderFooterDemo) }),
}

export const Disabled: Story = {
  render: () => ({ setup: () => () => h(ItemDisabledDemo) }),
}
