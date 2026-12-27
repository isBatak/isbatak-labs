import type { CollectionItem } from "@zag-js/collection"
import type * as machine from "@zag-js/select"
import { ark } from "@isbatak/ark-kit/solid"
import type { WithCollectionProps } from "../collection/collection-types"
import { Select, SelectItemGroupBase, SelectValueTextBase } from "./select-parts"
import type { ComponentProps, JSX } from "@solidjs/web"
import { createContext, omit, useContext } from "solid-js"
import { createSlotRecipeContext } from "@isbatak/solid-ui/jsx"
import { select } from "@isbatak/panda-ds/recipes"

import { Icon } from "../icon"

const { withProvider, withContext } = createSlotRecipeContext(select)

const StyledSelectRoot = withProvider(Select.Root, "root")

const AlignItemWithTriggerContext = createContext<() => boolean>(() => false)

const untrackedAnchorListeners = {
  ancestorScroll: true,
  ancestorResize: true,
  elementResize: false,
  layoutShift: false,
}

export type SelectRootProps<T extends CollectionItem = CollectionItem> = WithCollectionProps<
  ComponentProps<typeof StyledSelectRoot>,
  machine.Props<T>
> & {
  disableAnchorTracking?: boolean | undefined
}

export function SelectRoot<T extends CollectionItem>(props: SelectRootProps<T>): JSX.Element {
  const rest = omit(props, "alignItemWithTrigger", "disableAnchorTracking", "positioning")
  const Root = StyledSelectRoot as (props: SelectRootProps) => JSX.Element

  return (
    <AlignItemWithTriggerContext value={() => props.alignItemWithTrigger ?? false}>
      <Root
        alignItemWithTrigger={props.alignItemWithTrigger ?? false}
        positioning={{
          sameWidth: true,
          ...props.positioning,
          ...(props.disableAnchorTracking && { listeners: untrackedAnchorListeners }),
        }}
        {...rest}
      />
    </AlignItemWithTriggerContext>
  )
}

export const SelectRootProvider = withProvider(Select.RootProvider, "root")
export type SelectRootProviderProps = ComponentProps<typeof SelectRootProvider>

export const SelectLabel = withContext(Select.Label, "label")
export type SelectLabelProps = ComponentProps<typeof SelectLabel>

export const SelectControl = withContext(Select.Control, "control")
export type SelectControlProps = ComponentProps<typeof SelectControl>

export const SelectTrigger = withContext(Select.Trigger, "trigger")
export type SelectTriggerProps = ComponentProps<typeof SelectTrigger>

export const SelectValueText = withContext(SelectValueTextBase, "valueText")
export type SelectValueTextProps = ComponentProps<typeof SelectValueText>

export const SelectIndicatorGroup = withContext(ark.div, "indicatorGroup")
export type SelectIndicatorGroupProps = ComponentProps<typeof SelectIndicatorGroup>

const StyledSelectIndicator = withContext(Select.Indicator, "indicator")
export type SelectIndicatorProps = ComponentProps<typeof StyledSelectIndicator>

export function SelectIndicator(props: SelectIndicatorProps) {
  const rest = omit(props, "children")
  return <StyledSelectIndicator {...rest}>{props.children ?? <Icon name="chevron-down" />}</StyledSelectIndicator>
}

const StyledSelectClearTrigger = withContext(Select.ClearTrigger, "clearTrigger")
export type SelectClearTriggerProps = ComponentProps<typeof StyledSelectClearTrigger>

export function SelectClearTrigger(props: SelectClearTriggerProps) {
  const rest = omit(props, "children")
  return (
    <StyledSelectClearTrigger aria-label="Clear selection" {...rest}>
      {props.children ?? <Icon name="close" />}
    </StyledSelectClearTrigger>
  )
}

export const SelectPositioner = withContext(Select.Positioner, "positioner")
export type SelectPositionerProps = ComponentProps<typeof SelectPositioner>

const StyledSelectContent = withContext(Select.Content, "content")
export type SelectContentProps = ComponentProps<typeof StyledSelectContent>

export function SelectContent(props: SelectContentProps) {
  const alignItemWithTrigger = useContext(AlignItemWithTriggerContext)
  return <StyledSelectContent data-align-item-with-trigger={alignItemWithTrigger() ? "" : undefined} {...props} />
}

export const SelectList = withContext(Select.List, "list")
export type SelectListProps = ComponentProps<typeof SelectList>

export const SelectItemGroup = withContext(SelectItemGroupBase, "itemGroup")
export type SelectItemGroupProps = ComponentProps<typeof SelectItemGroup>

export const SelectItemGroupLabel = withContext(Select.ItemGroupLabel, "itemGroupLabel")
export type SelectItemGroupLabelProps = ComponentProps<typeof SelectItemGroupLabel>

export const SelectItem = withContext(Select.Item, "item")
export type SelectItemProps = ComponentProps<typeof SelectItem>

export const SelectItemText = withContext(Select.ItemText, "itemText")
export type SelectItemTextProps = ComponentProps<typeof SelectItemText>

export const SelectItemContent = withContext(ark.div, "itemContent")
export type SelectItemContentProps = ComponentProps<typeof SelectItemContent>

export const SelectItemDescription = withContext(ark.div, "itemDescription")
export type SelectItemDescriptionProps = ComponentProps<typeof SelectItemDescription>

const StyledSelectItemIndicator = withContext(Select.ItemIndicator, "itemIndicator")
export type SelectItemIndicatorProps = ComponentProps<typeof StyledSelectItemIndicator>

export function SelectItemIndicator(props: SelectItemIndicatorProps) {
  const rest = omit(props, "children")
  return <StyledSelectItemIndicator {...rest}>{props.children ?? <Icon name="check" />}</StyledSelectItemIndicator>
}

export const SelectSearch = withContext(ark.input, "search", {
  defaultProps: { type: "search", autocomplete: "off" },
})
export type SelectSearchProps = ComponentProps<typeof SelectSearch>

export const SelectEmpty = withContext(ark.div, "empty", {
  defaultProps: { role: "presentation" },
})
export type SelectEmptyProps = ComponentProps<typeof SelectEmpty>

export const SelectHiddenSelect = Select.HiddenSelect
export type SelectHiddenSelectProps = ComponentProps<typeof SelectHiddenSelect>

export const SelectContext = Select.Context
export type SelectContextProps = ComponentProps<typeof Select.Context>

export const SelectItemContext = Select.ItemContext
export type SelectItemContextProps = ComponentProps<typeof Select.ItemContext>
