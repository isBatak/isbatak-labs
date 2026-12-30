import type { Meta, StoryObj } from "storybook-solidjs-vite"
import { GridListDemo } from "@isbatak/compositions/ds/solid/grid-list/usage"
import { GridListActionsDemo } from "@isbatak/compositions/ds/solid/grid-list/actions"
import { GridListDisabledItemDemo } from "@isbatak/compositions/ds/solid/grid-list/disabled-item"
import { GridListExtendedDemo } from "@isbatak/compositions/ds/solid/grid-list/extended"
import { GridListGridLayoutDemo } from "@isbatak/compositions/ds/solid/grid-list/grid-layout"
import { GridListGroupsDemo } from "@isbatak/compositions/ds/solid/grid-list/groups"
import { GridListLinksDemo } from "@isbatak/compositions/ds/solid/grid-list/links"
import { GridListSizesDemo } from "@isbatak/compositions/ds/solid/grid-list/sizes"
import { GridListVariantsDemo } from "@isbatak/compositions/ds/solid/grid-list/variants"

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
