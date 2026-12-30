import { createParts, environment, locale } from "@isbatak/ark-kit/vue"
import * as machine from "@zag-js/gridlist"
import { type Component, defineComponent, h } from "vue"
import type { ComponentProps } from "vue-component-type-helpers"
import { createSlotRecipeContext } from "@isbatak/vue-ui/jsx"
import { gridList } from "@isbatak/panda-ds/recipes"

import { withGeneratedId } from "../../utils/with-generated-id"
import { labelFromGroup } from "../collection/collection-types"
import { Icon } from "../icon"

const GridList = createParts(
  machine,
  {
    root: "div",
    label: "div",
    content: "div",
    itemGroup: { tag: "div", scope: true },
    itemGroupLabel: { tag: "div", from: "itemGroup", props: [], resolve: labelFromGroup },
    item: { tag: "div", scope: true },
    cell: "div",
    itemIndicator: { tag: "span", from: "item", props: [] },
    itemCheckbox: { tag: "button", from: "item", props: [] },
    itemText: { tag: "span", from: "item", props: [] },
    empty: "div",
  },
  [locale, environment],
)

const { withProvider, withContext } = createSlotRecipeContext(gridList)

export const GridListRoot = withProvider(GridList.Root, "root")
export type GridListRootProps = ComponentProps<typeof GridListRoot>

export const GridListRootProvider = withProvider(GridList.RootProvider, "root")
export type GridListRootProviderProps = ComponentProps<typeof GridListRootProvider>

export const GridListLabel = withContext(GridList.Label, "label")
export type GridListLabelProps = ComponentProps<typeof GridListLabel>

export const GridListContent = withContext(GridList.Content, "content")
export type GridListContentProps = ComponentProps<typeof GridListContent>

export const GridListItemGroup = withContext(withGeneratedId(GridList.ItemGroup, "GridListItemGroupBase"), "itemGroup")
export type GridListItemGroupProps = ComponentProps<typeof GridListItemGroup>

export const GridListItemGroupLabel = withContext(GridList.ItemGroupLabel, "itemGroupLabel")
export type GridListItemGroupLabelProps = ComponentProps<typeof GridListItemGroupLabel>

export const GridListItem = withContext(GridList.Item, "item")
export type GridListItemProps = ComponentProps<typeof GridListItem>

export const GridListCell = withContext(GridList.Cell, "cell")
export type GridListCellProps = ComponentProps<typeof GridListCell>

const StyledGridListItemIndicator = withContext(GridList.ItemIndicator, "itemIndicator")
export type GridListItemIndicatorProps = ComponentProps<typeof StyledGridListItemIndicator>

export const GridListItemIndicator = defineComponent({
  name: "GridListItemIndicator",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    return () =>
      h(StyledGridListItemIndicator as Component, attrs, () => slots.default?.() ?? h(Icon, { name: "check" }))
  },
}) as unknown as typeof StyledGridListItemIndicator

/** Shows only in the selection modes that have checkboxes. */
const SelectionCheckbox = defineComponent({
  name: "GridListSelectionCheckbox",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const { api } = GridList.useContext()!
    return () =>
      api.value.hasCheckbox
        ? h(GridList.ItemCheckbox as Component, attrs, () => slots.default?.() ?? h(GridListItemIndicator as Component))
        : null
  },
}) as unknown as typeof GridList.ItemCheckbox

export const GridListItemCheckbox = withContext(SelectionCheckbox, "itemCheckbox")
export type GridListItemCheckboxProps = ComponentProps<typeof GridListItemCheckbox>

export const GridListItemText = withContext(GridList.ItemText, "itemText")
export type GridListItemTextProps = ComponentProps<typeof GridListItemText>

export const GridListEmpty = withContext(GridList.Empty, "empty")
export type GridListEmptyProps = ComponentProps<typeof GridListEmpty>

export const GridListContext = GridList.Context
export type GridListContextProps = ComponentProps<typeof GridListContext>

export const GridListItemContext = GridList.ItemContext
export type GridListItemContextProps = ComponentProps<typeof GridListItemContext>

export const useGridList = GridList.useMachine
export const useGridListContext = GridList.useContext
export const useGridListItemContext = GridList.useItemContext
export type UseGridListProps = NonNullable<Parameters<typeof useGridList>[0]>
export type UseGridListReturn = ReturnType<typeof useGridList>
