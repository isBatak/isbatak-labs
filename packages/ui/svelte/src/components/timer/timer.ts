import type { ComponentProps } from "svelte"
import { Timer } from "./timer-parts"

export { default as TimerRoot, type TimerRootProps } from "./timer-root.svelte"
export { default as TimerRootProvider, type TimerRootProviderProps } from "./timer-root-provider.svelte"
export { default as TimerArea, type TimerAreaProps } from "./timer-area.svelte"
export { default as TimerItemGroup, type TimerItemGroupProps } from "./timer-item-group.svelte"
export { default as TimerItem, type TimerItemProps } from "./timer-item.svelte"
export { default as TimerItemLabel, type TimerItemLabelProps } from "./timer-item-label.svelte"
export { default as TimerSeparator, type TimerSeparatorProps } from "./timer-separator.svelte"
export { default as TimerControl, type TimerControlProps } from "./timer-control.svelte"
export { default as TimerActionTrigger, type TimerActionTriggerProps } from "./timer-action-trigger.svelte"

export const TimerContext = Timer.Context
export type TimerContextProps = ComponentProps<typeof Timer.Context>

export const useTimer = Timer.useMachine
export const useTimerContext = Timer.useContext
export type UseTimerProps = Exclude<Parameters<typeof useTimer>[0], () => unknown>
export type UseTimerReturn = ReturnType<typeof useTimer>
