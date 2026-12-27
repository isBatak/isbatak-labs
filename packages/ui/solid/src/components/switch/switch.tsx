import { ark } from "@isbatak/ark-kit/solid"
import { createParts, environment, field, locale } from "@isbatak/ark-kit/solid"
import * as machine from "@zag-js/switch"
import { dataAttr } from "@zag-js/dom-query"
import type { ComponentProps, JSX } from "@solidjs/web"
import { omit } from "solid-js"
import { swittch } from "@isbatak/panda-ds/recipes"
import { createSlotRecipeContext } from "@isbatak/solid-ui/jsx"

const Switch = createParts(
  machine,
  { root: "label", label: "span", control: "span", thumb: "span", hiddenInput: "input" },
  [locale, environment, field({ ids: (ids) => ({ label: ids.label, hiddenInput: ids.control }) })],
)

const { withProvider, withContext } = createSlotRecipeContext(swittch)

export const SwitchRoot = withProvider(Switch.Root, "root")
export type SwitchRootProps = ComponentProps<typeof SwitchRoot>

export const SwitchRootProvider = withProvider(Switch.RootProvider, "root")
export type SwitchRootProviderProps = ComponentProps<typeof SwitchRootProvider>

export const SwitchLabel = withContext(Switch.Label, "label")
export type SwitchLabelProps = ComponentProps<typeof SwitchLabel>

export const SwitchControl = withContext(Switch.Control, "control")
export type SwitchControlProps = ComponentProps<typeof SwitchControl>

export const SwitchThumb = withContext(Switch.Thumb, "thumb")
export type SwitchThumbProps = ComponentProps<typeof SwitchThumb>

interface SwitchStateContentProps extends ComponentProps<typeof ark.span> {
  fallback?: JSX.Element | undefined
}

function SwitchStateContent(props: SwitchStateContentProps) {
  const { api } = useSwitchContext()!
  const rest = omit(props, "fallback", "children")
  return (
    <ark.span data-checked={dataAttr(api().checked)} {...rest}>
      {api().checked ? props.children : props.fallback}
    </ark.span>
  )
}

export const SwitchIndicator = withContext(SwitchStateContent, "indicator")
export type SwitchIndicatorProps = ComponentProps<typeof SwitchIndicator>

export const SwitchThumbIndicator = SwitchStateContent
export type SwitchThumbIndicatorProps = SwitchStateContentProps

export const SwitchHiddenInput = Switch.HiddenInput
export type SwitchHiddenInputProps = ComponentProps<typeof Switch.HiddenInput>

export const SwitchContext = Switch.Context
export type SwitchContextProps = ComponentProps<typeof Switch.Context>

export const useSwitch = Switch.useMachine
export const useSwitchContext = Switch.useContext
export type UseSwitchProps = NonNullable<Parameters<typeof useSwitch>[0]>
export type UseSwitchReturn = ReturnType<typeof useSwitch>
