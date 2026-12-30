import type { Meta, StoryObj } from "@storybook/react-vite"
import { GridListDemo } from "@isbatak/compositions/ds/react/grid-list/usage"
import { GridListActionsDemo } from "@isbatak/compositions/ds/react/grid-list/actions"
import { GridListDisabledItemDemo } from "@isbatak/compositions/ds/react/grid-list/disabled-item"
import { GridListExtendedDemo } from "@isbatak/compositions/ds/react/grid-list/extended"
import { GridListGridLayoutDemo } from "@isbatak/compositions/ds/react/grid-list/grid-layout"
import { GridListGroupsDemo } from "@isbatak/compositions/ds/react/grid-list/groups"
import { GridListLinksDemo } from "@isbatak/compositions/ds/react/grid-list/links"
import { GridListSizesDemo } from "@isbatak/compositions/ds/react/grid-list/sizes"
import { GridListVariantsDemo } from "@isbatak/compositions/ds/react/grid-list/variants"

const meta = {
  title: "DS/Grid list",
} satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

export const Usage: Story = {
  render: () => <GridListDemo />,
}

export const Actions: Story = {
  render: () => <GridListActionsDemo />,
}

export const DisabledItem: Story = {
  render: () => <GridListDisabledItemDemo />,
}

export const Extended: Story = {
  render: () => <GridListExtendedDemo />,
}

export const GridLayout: Story = {
  render: () => <GridListGridLayoutDemo />,
}

export const Groups: Story = {
  render: () => <GridListGroupsDemo />,
}

export const Links: Story = {
  render: () => <GridListLinksDemo />,
}

export const Sizes: Story = {
  render: () => <GridListSizesDemo />,
}

export const Variants: Story = {
  render: () => <GridListVariantsDemo />,
}
