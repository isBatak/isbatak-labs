import { omit, Show } from "solid-js"
import { createParts, environment, field, locale } from "@isbatak/ark-kit/solid"
import * as machine from "@zag-js/password-input"
import type { ComponentProps, JSX } from "@solidjs/web"
import { passwordInput } from "@isbatak/panda-ds/recipes"
import { createSlotRecipeContext } from "@isbatak/solid-ui/jsx"

const PasswordInput = createParts(
  machine,
  {
    root: "div",
    label: "label",
    control: "div",
    input: "input",
    visibilityTrigger: "button",
    indicator: "span",
  },
  [locale, environment, field({ ids: (ids) => ({ input: ids.control }) })],
)

const { withProvider, withContext } = createSlotRecipeContext(passwordInput)

export const PasswordInputRoot = withProvider(PasswordInput.Root, "root")
export type PasswordInputRootProps = ComponentProps<typeof PasswordInputRoot>

export const PasswordInputRootProvider = withProvider(PasswordInput.RootProvider, "root")
export type PasswordInputRootProviderProps = ComponentProps<typeof PasswordInputRootProvider>

export const PasswordInputLabel = withContext(PasswordInput.Label, "label")
export type PasswordInputLabelProps = ComponentProps<typeof PasswordInputLabel>

export const PasswordInputControl = withContext(PasswordInput.Control, "control")
export type PasswordInputControlProps = ComponentProps<typeof PasswordInputControl>

export const PasswordInputInput = withContext(PasswordInput.Input, "input")
export type PasswordInputInputProps = ComponentProps<typeof PasswordInputInput>

export const PasswordInputVisibilityTrigger = withContext(PasswordInput.VisibilityTrigger, "visibilityTrigger")
export type PasswordInputVisibilityTriggerProps = ComponentProps<typeof PasswordInputVisibilityTrigger>

interface VisibilityIndicatorProps extends ComponentProps<typeof PasswordInput.Indicator> {
  /** What to show while the password is hidden. */
  fallback?: JSX.Element
}

function VisibilityIndicator(props: VisibilityIndicatorProps) {
  const { api } = PasswordInput.useContext()!
  const rest = omit(props, "children", "fallback")
  return (
    <PasswordInput.Indicator {...rest}>
      <Show when={api().visible} fallback={props.fallback}>
        {props.children}
      </Show>
    </PasswordInput.Indicator>
  )
}

export const PasswordInputIndicator = withContext(VisibilityIndicator, "indicator")
export type PasswordInputIndicatorProps = ComponentProps<typeof PasswordInputIndicator>

export const PasswordInputContext = PasswordInput.Context
export type PasswordInputContextProps = ComponentProps<typeof PasswordInputContext>

export const usePasswordInput = PasswordInput.useMachine
export const usePasswordInputContext = PasswordInput.useContext
export type UsePasswordInputProps = NonNullable<Parameters<typeof usePasswordInput>[0]>
export type UsePasswordInputReturn = ReturnType<typeof usePasswordInput>
