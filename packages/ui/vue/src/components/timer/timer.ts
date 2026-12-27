import { createParts, environment } from "@isbatak/ark-kit/vue"
import * as machine from "@zag-js/timer"
import { type Component, defineComponent, h } from "vue"
import type { ComponentProps } from "vue-component-type-helpers"
import { createSlotRecipeContext } from "@isbatak/vue-ui/jsx"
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

export const TimerItem = defineComponent({
  name: "TimerItem",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const { api } = Timer.useContext()!
    return () =>
      h(
        StyledTimerItem as Component,
        attrs,
        () => slots.default?.() ?? api.value.formattedTime[attrs.type as machine.TimePart],
      )
  },
}) as unknown as typeof StyledTimerItem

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
