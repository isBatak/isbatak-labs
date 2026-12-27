import { createParts, environment, field, locale } from "@isbatak/ark-kit/vue"
import * as machine from "@zag-js/pin-input"
import type { ComponentProps } from "vue-component-type-helpers"
import { pinInput } from "@isbatak/panda-ds/recipes"
import { createSlotRecipeContext } from "@isbatak/vue-ui/jsx"

const PinInput = createParts(
  machine,
  {
    root: "div",
    label: "label",
    control: "div",
    input: { tag: "input", props: ["index"] },
    hiddenInput: "input",
  },
  [locale, environment, field({ ids: (ids) => ({ label: ids.label, hiddenInput: ids.control }) })],
)

const { withProvider, withContext } = createSlotRecipeContext(pinInput)

export const PinInputRoot = withProvider(PinInput.Root, "root", { forwardProps: ["mask"] })
export type PinInputRootProps = ComponentProps<typeof PinInputRoot>

export const PinInputRootProvider = withProvider(PinInput.RootProvider, "root", { forwardProps: ["mask"] })
export type PinInputRootProviderProps = ComponentProps<typeof PinInputRootProvider>

export const PinInputLabel = withContext(PinInput.Label, "label")
export type PinInputLabelProps = ComponentProps<typeof PinInputLabel>

export const PinInputControl = withContext(PinInput.Control, "control")
export type PinInputControlProps = ComponentProps<typeof PinInputControl>

export const PinInputInput = withContext(PinInput.Input, "input", {
  defaultProps: { placeholder: "○" },
})
export type PinInputInputProps = ComponentProps<typeof PinInputInput>

export const PinInputHiddenInput = PinInput.HiddenInput
export type PinInputHiddenInputProps = ComponentProps<typeof PinInputHiddenInput>

export const PinInputContext = PinInput.Context
export type PinInputContextProps = ComponentProps<typeof PinInputContext>

export const usePinInput = PinInput.useMachine
export const usePinInputContext = PinInput.useContext
export type UsePinInputProps = NonNullable<Parameters<typeof usePinInput>[0]>
export type UsePinInputReturn = ReturnType<typeof usePinInput>
