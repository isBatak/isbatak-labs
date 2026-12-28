import type { CollectionItem } from "@zag-js/collection"
import type * as machine from "@zag-js/combobox"
import type { WithCollectionProps } from "../collection/collection-types"
import { Combobox, ComboboxEmptyBase, ComboboxHiddenInputBase, ComboboxItemGroupBase } from "./combobox-parts"
import { ark } from "@isbatak/ark-kit/solid"
import type { ComponentProps, JSX } from "@solidjs/web"
import { omit } from "solid-js"
import { createSlotRecipeContext } from "@isbatak/solid-ui/jsx"
import { combobox } from "@isbatak/panda-ds/recipes"

import { Icon } from "../icon"

const { withProvider, withContext } = createSlotRecipeContext(combobox)

const StyledComboboxRoot = withProvider(Combobox.Root, "root")

export type ComboboxRootProps<T extends CollectionItem = CollectionItem> = WithCollectionProps<
  ComponentProps<typeof StyledComboboxRoot>,
  machine.Props<T>
>

export const ComboboxRoot = StyledComboboxRoot as <T extends CollectionItem>(props: ComboboxRootProps<T>) => JSX.Element

export const ComboboxRootProvider = withProvider(Combobox.RootProvider, "root")
export type ComboboxRootProviderProps = ComponentProps<typeof ComboboxRootProvider>

export const ComboboxLabel = withContext(Combobox.Label, "label")
export type ComboboxLabelProps = ComponentProps<typeof ComboboxLabel>

export const ComboboxControl = withContext(Combobox.Control, "control")
export type ComboboxControlProps = ComponentProps<typeof ComboboxControl>

export const ComboboxInput = withContext(Combobox.Input, "input")
export type ComboboxInputProps = ComponentProps<typeof ComboboxInput>

export const ComboboxIndicatorGroup = withContext(ark.div, "indicatorGroup")
export type ComboboxIndicatorGroupProps = ComponentProps<typeof ComboboxIndicatorGroup>

const StyledComboboxTrigger = withContext(Combobox.Trigger, "trigger")
export type ComboboxTriggerProps = ComponentProps<typeof StyledComboboxTrigger>

export function ComboboxTrigger(props: ComboboxTriggerProps) {
  const rest = omit(props, "children")
  return <StyledComboboxTrigger {...rest}>{props.children ?? <Icon name="chevron-down" />}</StyledComboboxTrigger>
}

const StyledComboboxClearTrigger = withContext(Combobox.ClearTrigger, "clearTrigger")
export type ComboboxClearTriggerProps = ComponentProps<typeof StyledComboboxClearTrigger>

export function ComboboxClearTrigger(props: ComboboxClearTriggerProps) {
  const rest = omit(props, "children")
  return (
    <StyledComboboxClearTrigger aria-label="Clear value" {...rest}>
      {props.children ?? <Icon name="close" />}
    </StyledComboboxClearTrigger>
  )
}

export const ComboboxPositioner = withContext(Combobox.Positioner, "positioner")
export type ComboboxPositionerProps = ComponentProps<typeof ComboboxPositioner>

export const ComboboxContent = withContext(Combobox.Content, "content")
export type ComboboxContentProps = ComponentProps<typeof ComboboxContent>

export const ComboboxList = withContext(Combobox.List, "list")
export type ComboboxListProps = ComponentProps<typeof ComboboxList>

export const ComboboxItemGroup = withContext(ComboboxItemGroupBase, "itemGroup")
export type ComboboxItemGroupProps = ComponentProps<typeof ComboboxItemGroup>

export const ComboboxItemGroupLabel = withContext(Combobox.ItemGroupLabel, "itemGroupLabel")
export type ComboboxItemGroupLabelProps = ComponentProps<typeof ComboboxItemGroupLabel>

export const ComboboxItem = withContext(Combobox.Item, "item")
export type ComboboxItemProps = ComponentProps<typeof ComboboxItem>

export const ComboboxItemText = withContext(Combobox.ItemText, "itemText")
export type ComboboxItemTextProps = ComponentProps<typeof ComboboxItemText>

export const ComboboxItemContent = withContext(ark.div, "itemContent")
export type ComboboxItemContentProps = ComponentProps<typeof ComboboxItemContent>

export const ComboboxItemDescription = withContext(ark.div, "itemDescription")
export type ComboboxItemDescriptionProps = ComponentProps<typeof ComboboxItemDescription>

const StyledComboboxItemIndicator = withContext(Combobox.ItemIndicator, "itemIndicator")
export type ComboboxItemIndicatorProps = ComponentProps<typeof StyledComboboxItemIndicator>

export function ComboboxItemIndicator(props: ComboboxItemIndicatorProps) {
  const rest = omit(props, "children")
  return <StyledComboboxItemIndicator {...rest}>{props.children ?? <Icon name="check" />}</StyledComboboxItemIndicator>
}

export const ComboboxEmpty = withContext(ComboboxEmptyBase, "empty")
export type ComboboxEmptyProps = ComponentProps<typeof ComboboxEmpty>

export const ComboboxHiddenInput = ComboboxHiddenInputBase
export type ComboboxHiddenInputProps = ComponentProps<typeof ComboboxHiddenInput>

export const ComboboxContext = Combobox.Context
export type ComboboxContextProps = ComponentProps<typeof Combobox.Context>

export const ComboboxItemContext = Combobox.ItemContext
export type ComboboxItemContextProps = ComponentProps<typeof Combobox.ItemContext>

export const useComboboxItemContext = Combobox.useItemContext
