export { default as Root, type AutocompleteRootProps as RootProps } from "./autocomplete-root.svelte"
export {
  default as RootProvider,
  type AutocompleteRootProviderProps as RootProviderProps,
} from "./autocomplete-root-provider.svelte"
export { default as Label, type AutocompleteLabelProps as LabelProps } from "./autocomplete-label.svelte"
export { default as Control, type AutocompleteControlProps as ControlProps } from "./autocomplete-control.svelte"
export { default as Input, type AutocompleteInputProps as InputProps } from "./autocomplete-input.svelte"
export {
  default as IndicatorGroup,
  type AutocompleteIndicatorGroupProps as IndicatorGroupProps,
} from "./autocomplete-indicator-group.svelte"
export { default as Trigger, type AutocompleteTriggerProps as TriggerProps } from "./autocomplete-trigger.svelte"
export {
  default as ClearTrigger,
  type AutocompleteClearTriggerProps as ClearTriggerProps,
} from "./autocomplete-clear-trigger.svelte"
export {
  default as Positioner,
  type AutocompletePositionerProps as PositionerProps,
} from "./autocomplete-positioner.svelte"
export { default as Content, type AutocompleteContentProps as ContentProps } from "./autocomplete-content.svelte"
export { default as List, type AutocompleteListProps as ListProps } from "./autocomplete-list.svelte"
export {
  default as ItemGroup,
  type AutocompleteItemGroupProps as ItemGroupProps,
} from "./autocomplete-item-group.svelte"
export {
  default as ItemGroupLabel,
  type AutocompleteItemGroupLabelProps as ItemGroupLabelProps,
} from "./autocomplete-item-group-label.svelte"
export { default as Item, type AutocompleteItemProps as ItemProps } from "./autocomplete-item.svelte"
export { default as ItemText, type AutocompleteItemTextProps as ItemTextProps } from "./autocomplete-item-text.svelte"
export {
  default as ItemDescription,
  type AutocompleteItemDescriptionProps as ItemDescriptionProps,
} from "./autocomplete-item-description.svelte"
export {
  default as Separator,
  type AutocompleteSeparatorProps as SeparatorProps,
} from "./autocomplete-separator.svelte"
export { default as Empty, type AutocompleteEmptyProps as EmptyProps } from "./autocomplete-empty.svelte"

export {
  AutocompleteContext as Context,
  type AutocompleteContextProps as ContextProps,
  AutocompleteItemContext as ItemContext,
  type AutocompleteItemContextProps as ItemContextProps,
} from "./autocomplete"

export type {
  HighlightChangeDetails,
  OpenChangeDetails,
  SelectionDetails,
  ValueChangeDetails,
} from "@zag-js/autocomplete"
