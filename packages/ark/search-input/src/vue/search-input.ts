import { createParts, definePrimitive, locale } from "@isbatak/ark-kit/vue"
import { anatomy, props } from "../core"
import { connect, machine } from "../machine"

const parts = createParts(
  definePrimitive({ anatomy, machine, connect, props }),
  {
    root: "div",
    label: "label",
    control: "div",
    icon: "div",
    input: "input",
    clearTrigger: "button",
  },
  [locale],
)

export const SearchInputRoot = parts.Root
export type SearchInputRootProps = InstanceType<typeof SearchInputRoot>["$props"]

export const SearchInputRootProvider = parts.RootProvider
export type SearchInputRootProviderProps = InstanceType<typeof SearchInputRootProvider>["$props"]

export const SearchInputLabel = parts.Label
export type SearchInputLabelProps = InstanceType<typeof SearchInputLabel>["$props"]

export const SearchInputControl = parts.Control
export type SearchInputControlProps = InstanceType<typeof SearchInputControl>["$props"]

export const SearchInputIcon = parts.Icon
export type SearchInputIconProps = InstanceType<typeof SearchInputIcon>["$props"]

export const SearchInputInput = parts.Input
export type SearchInputInputProps = InstanceType<typeof SearchInputInput>["$props"]

export const SearchInputClearTrigger = parts.ClearTrigger
export type SearchInputClearTriggerProps = InstanceType<typeof SearchInputClearTrigger>["$props"]

export const SearchInputContext = parts.Context
export type SearchInputContextProps = InstanceType<typeof SearchInputContext>["$props"]

export const useSearchInput = parts.useMachine
export type UseSearchInputProps = NonNullable<Parameters<typeof useSearchInput>[0]>
export type UseSearchInputReturn = ReturnType<typeof useSearchInput>

export const useSearchInputContext = parts.useContext
