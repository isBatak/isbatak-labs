import type { Meta, StoryObj } from "@storybook/svelte-vite"
import GridListDemo from "@isbatak/compositions/ds/svelte/grid-list/usage"
import GridListActionsDemo from "@isbatak/compositions/ds/svelte/grid-list/actions"
import GridListDisabledItemDemo from "@isbatak/compositions/ds/svelte/grid-list/disabled-item"
import GridListExtendedDemo from "@isbatak/compositions/ds/svelte/grid-list/extended"
import GridListGridLayoutDemo from "@isbatak/compositions/ds/svelte/grid-list/grid-layout"
import GridListGroupsDemo from "@isbatak/compositions/ds/svelte/grid-list/groups"
import GridListLinksDemo from "@isbatak/compositions/ds/svelte/grid-list/links"
import GridListSizesDemo from "@isbatak/compositions/ds/svelte/grid-list/sizes"
import GridListVariantsDemo from "@isbatak/compositions/ds/svelte/grid-list/variants"

const meta = {
  title: "DS/Grid list",
} satisfies Meta

export default meta

export const Usage: StoryObj<typeof GridListDemo> = {
  render: () => ({ Component: GridListDemo }),
}

export const Actions: StoryObj<typeof GridListActionsDemo> = {
  render: () => ({ Component: GridListActionsDemo }),
}

export const DisabledItem: StoryObj<typeof GridListDisabledItemDemo> = {
  render: () => ({ Component: GridListDisabledItemDemo }),
}

export const Extended: StoryObj<typeof GridListExtendedDemo> = {
  render: () => ({ Component: GridListExtendedDemo }),
}

export const GridLayout: StoryObj<typeof GridListGridLayoutDemo> = {
  render: () => ({ Component: GridListGridLayoutDemo }),
}

export const Groups: StoryObj<typeof GridListGroupsDemo> = {
  render: () => ({ Component: GridListGroupsDemo }),
}

export const Links: StoryObj<typeof GridListLinksDemo> = {
  render: () => ({ Component: GridListLinksDemo }),
}

export const Sizes: StoryObj<typeof GridListSizesDemo> = {
  render: () => ({ Component: GridListSizesDemo }),
}

export const Variants: StoryObj<typeof GridListVariantsDemo> = {
  render: () => ({ Component: GridListVariantsDemo }),
}
