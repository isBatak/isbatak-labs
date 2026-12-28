import { createParts, environment } from "@isbatak/ark-kit/solid"
import * as machine from "@zag-js/timer"
import type { ComponentProps } from "@solidjs/web"
import { createSlotRecipeContext } from "@isbatak/solid-ui/jsx"
import { timer } from "@isbatak/panda-ds/recipes"

const Timer = createParts(
  machine,
  {
    root: "div",
    area: "div",
    item: { tag: "div", props: ["type"] },
    separator: "div",
    control: "div",
    actionTrigger: { tag: "button", props: ["action"] },
  },
  [environment],
)

const { withProvider, withContext } = createSlotRecipeContext(timer)

export const TimerRoot = withProvider(Timer.Root, "root")
export type TimerRootProps = ComponentProps<typeof TimerRoot>

export const TimerRootProvider = withProvider(Timer.RootProvider, "root")
export type TimerRootProviderProps = ComponentProps<typeof TimerRootProvider>

export const TimerArea = withContext(Timer.Area, "area")
export type TimerAreaProps = ComponentProps<typeof TimerArea>

export const TimerItemGroup = withContext("div", "itemGroup")
export type TimerItemGroupProps = ComponentProps<typeof TimerItemGroup>

const StyledTimerItem = withContext(Timer.Item, "item")
export type TimerItemProps = ComponentProps<typeof StyledTimerItem>

export function TimerItem(props: TimerItemProps) {
  const { api } = useTimerContext()!
  return <StyledTimerItem {...props}>{props.children ?? api().formattedTime[props.type]}</StyledTimerItem>
}

export const TimerItemLabel = withContext("span", "itemLabel")
export type TimerItemLabelProps = ComponentProps<typeof TimerItemLabel>

export const TimerSeparator = withContext(Timer.Separator, "separator")
export type TimerSeparatorProps = ComponentProps<typeof TimerSeparator>

export const TimerControl = withContext(Timer.Control, "control")
export type TimerControlProps = ComponentProps<typeof TimerControl>

export const TimerActionTrigger = withContext(Timer.ActionTrigger, "actionTrigger")
export type TimerActionTriggerProps = ComponentProps<typeof TimerActionTrigger>

export const TimerContext = Timer.Context
export type TimerContextProps = ComponentProps<typeof Timer.Context>

export const useTimer = Timer.useMachine
export const useTimerContext = Timer.useContext
export type UseTimerProps = NonNullable<Parameters<typeof useTimer>[0]>
export type UseTimerReturn = ReturnType<typeof useTimer>
