import type { ComponentProps } from "svelte"
import { Toggle } from "./toggle-parts"

export const ToggleRoot = Toggle.Root
export type ToggleRootProps = ComponentProps<typeof Toggle.Root>

export { default as ToggleIndicator, type ToggleIndicatorProps } from "./toggle-indicator.svelte"

export const ToggleContext = Toggle.Context

export const useToggle = Toggle.useMachine
export const useToggleContext = Toggle.useContext
export type UseToggleReturn = ReturnType<typeof useToggle>
