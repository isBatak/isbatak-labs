import type { Meta, StoryObj } from "storybook-solidjs-vite"
import { ItemDemo } from "@isbatak/compositions/ds/solid/item/usage"
import { ItemVariantsDemo } from "@isbatak/compositions/ds/solid/item/variants"
import { ItemSurfacesDemo } from "@isbatak/compositions/ds/solid/item/surfaces"
import { ItemSizesDemo } from "@isbatak/compositions/ds/solid/item/sizes"
import { ItemMediaDemo } from "@isbatak/compositions/ds/solid/item/media"
import { ItemActionsDemo } from "@isbatak/compositions/ds/solid/item/actions"
import { ItemGroupDemo } from "@isbatak/compositions/ds/solid/item/group"
import { ItemHeaderFooterDemo } from "@isbatak/compositions/ds/solid/item/header-footer"
import { ItemDisabledDemo } from "@isbatak/compositions/ds/solid/item/disabled"

const meta = {
  title: "DS/Item",
} satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

export const Usage: Story = {
  render: () => <ItemDemo />,
}

export const Variants: Story = {
  render: () => <ItemVariantsDemo />,
}

export const Surfaces: Story = {
  render: () => <ItemSurfacesDemo />,
}

export const Sizes: Story = {
  render: () => <ItemSizesDemo />,
}

export const Media: Story = {
  render: () => <ItemMediaDemo />,
}

export const Actions: Story = {
  render: () => <ItemActionsDemo />,
}

export const Group: Story = {
  render: () => <ItemGroupDemo />,
}

export const HeaderFooter: Story = {
  render: () => <ItemHeaderFooterDemo />,
}

export const Disabled: Story = {
  render: () => <ItemDisabledDemo />,
}
