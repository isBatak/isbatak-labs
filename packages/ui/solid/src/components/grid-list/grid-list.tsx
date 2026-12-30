import { createParts, environment, locale } from "@isbatak/ark-kit/solid"
import type { CollectionItem } from "@zag-js/collection"
import * as machine from "@zag-js/gridlist"
import type { ComponentProps, JSX } from "@solidjs/web"
import { createUniqueId, omit, Show } from "solid-js"
import { createSlotRecipeContext } from "@isbatak/solid-ui/jsx"
import { gridList } from "@isbatak/panda-ds/recipes"

import { labelFromGroup, type WithCollectionProps } from "../collection/collection-types"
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

const StyledGridListRoot = withProvider(GridList.Root, "root")

export type GridListRootProps<T extends CollectionItem = CollectionItem> = WithCollectionProps<
  ComponentProps<typeof StyledGridListRoot>,
  machine.Props<T>
>

export const GridListRoot = StyledGridListRoot as <T extends CollectionItem>(props: GridListRootProps<T>) => JSX.Element

export const GridListRootProvider = withProvider(GridList.RootProvider, "root")
export type GridListRootProviderProps = ComponentProps<typeof GridListRootProvider>

export const GridListLabel = withContext(GridList.Label, "label")
export type GridListLabelProps = ComponentProps<typeof GridListLabel>

export const GridListContent = withContext(GridList.Content, "content")
export type GridListContentProps = ComponentProps<typeof GridListContent>

type GridListItemGroupBaseProps = Omit<ComponentProps<typeof GridList.ItemGroup>, "id"> & { id?: string | undefined }

function GridListItemGroupBase(props: GridListItemGroupBaseProps) {
  const id = createUniqueId()
  return <GridList.ItemGroup {...props} id={props.id ?? id} />
}

export const GridListItemGroup = withContext(GridListItemGroupBase, "itemGroup")
export type GridListItemGroupProps = ComponentProps<typeof GridListItemGroup>

export const GridListItemGroupLabel = withContext(GridList.ItemGroupLabel, "itemGroupLabel")
export type GridListItemGroupLabelProps = ComponentProps<typeof GridListItemGroupLabel>

export const GridListItem = withContext(GridList.Item, "item")
export type GridListItemProps = ComponentProps<typeof GridListItem>

export const GridListCell = withContext(GridList.Cell, "cell")
export type GridListCellProps = ComponentProps<typeof GridListCell>

const StyledGridListItemIndicator = withContext(GridList.ItemIndicator, "itemIndicator")
export type GridListItemIndicatorProps = ComponentProps<typeof StyledGridListItemIndicator>

export function GridListItemIndicator(props: GridListItemIndicatorProps) {
  const rest = omit(props, "children")
  return <StyledGridListItemIndicator {...rest}>{props.children ?? <Icon name="check" />}</StyledGridListItemIndicator>
}

/** Shows only in the selection modes that have checkboxes. */
function SelectionCheckbox(props: ComponentProps<typeof GridList.ItemCheckbox>) {
  const { api } = GridList.useContext()!
  const rest = omit(props, "children")
  return (
    <Show when={api().hasCheckbox}>
      <GridList.ItemCheckbox {...rest}>{props.children ?? <GridListItemIndicator />}</GridList.ItemCheckbox>
    </Show>
  )
}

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
