import type { Meta, StoryObj } from "@storybook/vue3-vite"
import { h } from "vue"
import GridListDemo from "@isbatak/compositions/ds/vue/grid-list/usage"
import GridListActionsDemo from "@isbatak/compositions/ds/vue/grid-list/actions"
import GridListDisabledItemDemo from "@isbatak/compositions/ds/vue/grid-list/disabled-item"
import GridListExtendedDemo from "@isbatak/compositions/ds/vue/grid-list/extended"
import GridListGridLayoutDemo from "@isbatak/compositions/ds/vue/grid-list/grid-layout"
import GridListGroupsDemo from "@isbatak/compositions/ds/vue/grid-list/groups"
import GridListLinksDemo from "@isbatak/compositions/ds/vue/grid-list/links"
import GridListSizesDemo from "@isbatak/compositions/ds/vue/grid-list/sizes"
import GridListVariantsDemo from "@isbatak/compositions/ds/vue/grid-list/variants"

const meta = {
  title: "DS/Grid list",
} satisfies Meta

export default meta

type Story = StoryObj<typeof meta>

export const Usage: Story = {
  render: () => ({ setup: () => () => h(GridListDemo) }),
}

export const Actions: Story = {
  render: () => ({ setup: () => () => h(GridListActionsDemo) }),
}

export const DisabledItem: Story = {
  render: () => ({ setup: () => () => h(GridListDisabledItemDemo) }),
}

export const Extended: Story = {
  render: () => ({ setup: () => () => h(GridListExtendedDemo) }),
}

export const GridLayout: Story = {
  render: () => ({ setup: () => () => h(GridListGridLayoutDemo) }),
}

export const Groups: Story = {
  render: () => ({ setup: () => () => h(GridListGroupsDemo) }),
}

export const Links: Story = {
  render: () => ({ setup: () => () => h(GridListLinksDemo) }),
}

export const Sizes: Story = {
  render: () => ({ setup: () => () => h(GridListSizesDemo) }),
}

export const Variants: Story = {
  render: () => ({ setup: () => () => h(GridListVariantsDemo) }),
}
