export {
  TagsInputRoot,
  TagsInputRootProvider,
  TagsInputLabel,
  TagsInputControl,
  TagsInputInput,
  TagsInputClearTrigger,
  TagsInputItem,
  TagsInputItemPreview,
  TagsInputItemText,
  TagsInputItemInput,
  TagsInputItemDeleteTrigger,
  TagsInputHiddenInput,
  TagsInputContext,
  TagsInputItemContext,
} from "./tags-input"

export type {
  TagsInputRootProps,
  TagsInputRootProviderProps,
  TagsInputLabelProps,
  TagsInputControlProps,
  TagsInputInputProps,
  TagsInputClearTriggerProps,
  TagsInputItemProps,
  TagsInputItemPreviewProps,
  TagsInputItemTextProps,
  TagsInputItemInputProps,
  TagsInputItemDeleteTriggerProps,
  TagsInputHiddenInputProps,
  TagsInputContextProps,
  TagsInputItemContextProps,
} from "./tags-input"

export { useTagsInput, useTagsInputContext } from "./tags-input"
export type { UseTagsInputProps, UseTagsInputReturn } from "./tags-input"
export type {
  HighlightChangeDetails as TagsInputHighlightChangeDetails,
  InputValueChangeDetails as TagsInputInputValueChangeDetails,
  ValidityChangeDetails as TagsInputValidityChangeDetails,
  ValueChangeDetails as TagsInputValueChangeDetails,
} from "@zag-js/tags-input"

export * as TagsInput from "./namespace"
