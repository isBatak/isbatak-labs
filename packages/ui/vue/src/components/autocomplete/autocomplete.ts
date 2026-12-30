import { ark, createParts, environment, field, locale, presence } from "@isbatak/ark-kit/vue"
import * as machine from "@zag-js/autocomplete"
import { type Component, defineComponent, h } from "vue"
import type { ComponentProps } from "vue-component-type-helpers"
import { createSlotRecipeContext } from "@isbatak/vue-ui/jsx"
import { autocomplete } from "@isbatak/panda-ds/recipes"

import { withGeneratedId } from "../../utils/with-generated-id"
import { labelFromGroup } from "../collection/collection-types"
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

export const AutocompleteRoot = withProvider(Autocomplete.Root, "root")
export type AutocompleteRootProps = ComponentProps<typeof AutocompleteRoot>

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

export const AutocompleteTrigger = defineComponent({
  name: "AutocompleteTrigger",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    return () =>
      h(StyledAutocompleteTrigger as Component, attrs, () => slots.default?.() ?? h(Icon, { name: "chevron-down" }))
  },
}) as unknown as typeof StyledAutocompleteTrigger

const StyledAutocompleteClearTrigger = withContext(Autocomplete.ClearTrigger, "clearTrigger")
export type AutocompleteClearTriggerProps = ComponentProps<typeof StyledAutocompleteClearTrigger>

export const AutocompleteClearTrigger = defineComponent({
  name: "AutocompleteClearTrigger",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    return () =>
      h(StyledAutocompleteClearTrigger as Component, attrs, () => slots.default?.() ?? h(Icon, { name: "close" }))
  },
}) as unknown as typeof StyledAutocompleteClearTrigger

export const AutocompletePositioner = withContext(Autocomplete.Positioner, "positioner")
export type AutocompletePositionerProps = ComponentProps<typeof AutocompletePositioner>

export const AutocompleteContent = withContext(Autocomplete.Content, "content")
export type AutocompleteContentProps = ComponentProps<typeof AutocompleteContent>

export const AutocompleteList = withContext(Autocomplete.List, "list")
export type AutocompleteListProps = ComponentProps<typeof AutocompleteList>

export const AutocompleteItemGroup = withContext(
  withGeneratedId(Autocomplete.ItemGroup, "AutocompleteItemGroupBase"),
  "itemGroup",
)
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
