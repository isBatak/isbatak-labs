export {
  TimerRoot,
  TimerRootProvider,
  TimerArea,
  TimerItemGroup,
  TimerItem,
  TimerItemLabel,
  TimerSeparator,
  TimerControl,
  TimerActionTrigger,
  TimerContext,
} from "./timer"

export type {
  TimerRootProps,
  TimerRootProviderProps,
  TimerAreaProps,
  TimerItemGroupProps,
  TimerItemProps,
  TimerItemLabelProps,
  TimerSeparatorProps,
  TimerControlProps,
  TimerActionTriggerProps,
  TimerContextProps,
} from "./timer"

export { useTimer, useTimerContext } from "./timer"
export type { UseTimerProps, UseTimerReturn } from "./timer"
export type { TickDetails as TimerTickDetails } from "@zag-js/timer"

export * as Timer from "./namespace"
