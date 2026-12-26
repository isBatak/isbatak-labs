export {
  NumberInputRoot,
  NumberInputRootProvider,
  NumberInputLabel,
  NumberInputControl,
  NumberInputInput,
  NumberInputValueText,
  NumberInputIncrementTrigger,
  NumberInputDecrementTrigger,
  NumberInputScrubber,
  NumberInputHiddenInput,
  NumberInputContext,
} from "./number-input"

export type {
  NumberInputRootProps,
  NumberInputRootProviderProps,
  NumberInputLabelProps,
  NumberInputControlProps,
  NumberInputInputProps,
  NumberInputValueTextProps,
  NumberInputIncrementTriggerProps,
  NumberInputDecrementTriggerProps,
  NumberInputScrubberProps,
  NumberInputHiddenInputProps,
  NumberInputContextProps,
} from "./number-input"

export { useNumberInput, useNumberInputContext } from "./number-input"
export type { UseNumberInputProps, UseNumberInputReturn } from "./number-input"
export type {
  FocusChangeDetails as NumberInputFocusChangeDetails,
  ValueChangeDetails as NumberInputValueChangeDetails,
  ValueInvalidDetails as NumberInputValueInvalidDetails,
} from "@zag-js/number-input"

export * as NumberInput from "./namespace"
