import type { ComponentProps } from "svelte"
import { Switch } from "./switch-parts"

export const SwitchHiddenInput = Switch.HiddenInput
export type SwitchHiddenInputProps = ComponentProps<typeof Switch.HiddenInput>

export const SwitchContext = Switch.Context
export type SwitchContextProps = ComponentProps<typeof Switch.Context>

export const useSwitch = Switch.useMachine
export const useSwitchContext = Switch.useContext
export type UseSwitchProps = Exclude<Parameters<typeof useSwitch>[0], () => unknown>
export type UseSwitchReturn = ReturnType<typeof useSwitch>
