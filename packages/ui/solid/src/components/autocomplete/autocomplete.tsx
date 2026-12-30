import { ark, createParts, environment, field, locale, presence } from "@isbatak/ark-kit/solid"
import type { CollectionItem } from "@zag-js/collection"
import * as machine from "@zag-js/autocomplete"
import type { ComponentProps, JSX } from "@solidjs/web"
import { createUniqueId, omit } from "solid-js"
import { createSlotRecipeContext } from "@isbatak/solid-ui/jsx"
import { autocomplete } from "@isbatak/panda-ds/recipes"

import { labelFromGroup, type WithCollectionProps } from "../collection/collection-types"
import { Icon } from "../icon"

const Autocomplete = createParts(
  machine,
  {
    root: "div",
    label: "label",
    control: "div",
    input: "input",
    trigger: "button",
    clearTrigger: "button",
    positioner: "div",
    content: "div",
    list: "div",
    itemGroup: { tag: "div", scope: true },
    itemGroupLabel: { tag: "div", from: "itemGroup", props: [], resolve: labelFromGroup },
    item: { tag: "div", scope: true },
    itemText: { tag: "span", from: "item", props: [] },
    separator: "div",
    empty: "div",
  },
  [
    locale,
    environment,
    field({ ids: (ids) => ({ label: ids.label, input: ids.control }) }),
    presence({ parts: "content", gate: ["positioner"], controls: ["trigger"] }),
  ],
)

const { withProvider, withContext } = createSlotRecipeContext(autocomplete)

const StyledAutocompleteRoot = withProvider(Autocomplete.Root, "root")

export type AutocompleteRootProps<T extends CollectionItem = CollectionItem> = WithCollectionProps<
  ComponentProps<typeof StyledAutocompleteRoot>,
  machine.Props<T>
>

export const AutocompleteRoot = StyledAutocompleteRoot as <T extends CollectionItem>(
  props: AutocompleteRootProps<T>,
) => JSX.Element

export const AutocompleteRootProvider = withProvider(Autocomplete.RootProvider, "root")
export type AutocompleteRootProviderProps = ComponentProps<typeof AutocompleteRootProvider>

export const AutocompleteLabel = withContext(Autocomplete.Label, "label")
export type AutocompleteLabelProps = ComponentProps<typeof AutocompleteLabel>

export const AutocompleteControl = withContext(Autocomplete.Control, "control")
export type AutocompleteControlProps = ComponentProps<typeof AutocompleteControl>

export const AutocompleteInput = withContext(Autocomplete.Input, "input")
export type AutocompleteInputProps = ComponentProps<typeof AutocompleteInput>

export const AutocompleteIndicatorGroup = withContext(ark.div, "indicatorGroup")
export type AutocompleteIndicatorGroupProps = ComponentProps<typeof AutocompleteIndicatorGroup>

const StyledAutocompleteTrigger = withContext(Autocomplete.Trigger, "trigger")
export type AutocompleteTriggerProps = ComponentProps<typeof StyledAutocompleteTrigger>

export function AutocompleteTrigger(props: AutocompleteTriggerProps) {
  const rest = omit(props, "children")
  return (
    <StyledAutocompleteTrigger {...rest}>{props.children ?? <Icon name="chevron-down" />}</StyledAutocompleteTrigger>
  )
}

const StyledAutocompleteClearTrigger = withContext(Autocomplete.ClearTrigger, "clearTrigger")
export type AutocompleteClearTriggerProps = ComponentProps<typeof StyledAutocompleteClearTrigger>

export function AutocompleteClearTrigger(props: AutocompleteClearTriggerProps) {
  const rest = omit(props, "children")
  return (
    <StyledAutocompleteClearTrigger {...rest}>{props.children ?? <Icon name="close" />}</StyledAutocompleteClearTrigger>
  )
}

export const AutocompletePositioner = withContext(Autocomplete.Positioner, "positioner")
export type AutocompletePositionerProps = ComponentProps<typeof AutocompletePositioner>

export const AutocompleteContent = withContext(Autocomplete.Content, "content")
export type AutocompleteContentProps = ComponentProps<typeof AutocompleteContent>

export const AutocompleteList = withContext(Autocomplete.List, "list")
export type AutocompleteListProps = ComponentProps<typeof AutocompleteList>

type AutocompleteItemGroupBaseProps = Omit<ComponentProps<typeof Autocomplete.ItemGroup>, "id"> & {
  id?: string | undefined
}

function AutocompleteItemGroupBase(props: AutocompleteItemGroupBaseProps) {
  const id = createUniqueId()
  return <Autocomplete.ItemGroup {...props} id={props.id ?? id} />
}

export const AutocompleteItemGroup = withContext(AutocompleteItemGroupBase, "itemGroup")
export type AutocompleteItemGroupProps = ComponentProps<typeof AutocompleteItemGroup>

export const AutocompleteItemGroupLabel = withContext(Autocomplete.ItemGroupLabel, "itemGroupLabel")
export type AutocompleteItemGroupLabelProps = ComponentProps<typeof AutocompleteItemGroupLabel>

export const AutocompleteItem = withContext(Autocomplete.Item, "item")
export type AutocompleteItemProps = ComponentProps<typeof AutocompleteItem>

export const AutocompleteItemText = withContext(Autocomplete.ItemText, "itemText")
export type AutocompleteItemTextProps = ComponentProps<typeof AutocompleteItemText>

export const AutocompleteItemDescription = withContext(ark.div, "itemDescription")
export type AutocompleteItemDescriptionProps = ComponentProps<typeof AutocompleteItemDescription>

export const AutocompleteSeparator = withContext(Autocomplete.Separator, "separator")
export type AutocompleteSeparatorProps = ComponentProps<typeof AutocompleteSeparator>

export const AutocompleteEmpty = withContext(Autocomplete.Empty, "empty")
export type AutocompleteEmptyProps = ComponentProps<typeof AutocompleteEmpty>

export const AutocompleteContext = Autocomplete.Context
export type AutocompleteContextProps = ComponentProps<typeof AutocompleteContext>

export const AutocompleteItemContext = Autocomplete.ItemContext
export type AutocompleteItemContextProps = ComponentProps<typeof AutocompleteItemContext>

export const useAutocomplete = Autocomplete.useMachine
export const useAutocompleteContext = Autocomplete.useContext
export const useAutocompleteItemContext = Autocomplete.useItemContext
export type UseAutocompleteProps = NonNullable<Parameters<typeof useAutocomplete>[0]>
export type UseAutocompleteReturn = ReturnType<typeof useAutocomplete>
