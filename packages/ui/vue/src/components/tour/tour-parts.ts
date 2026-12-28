import { createParts, environment, locale, type PartComponent, presence } from "@isbatak/ark-kit/vue"
import * as machine from "@zag-js/tour"
import { type Component, defineComponent, h, type PropType } from "vue"

export { waitForElement, waitForElementValue, waitForPromise } from "@zag-js/tour"

export const Tour = createParts(
  machine,
  {
    backdrop: "div",
    spotlight: "div",
    positioner: "div",
    content: "div",
    arrow: "div",
    arrowTip: "div",
    title: "h2",
    description: "div",
    progressText: "div",
    closeTrigger: "button",
    actionTrigger: { tag: "button", props: ["action"] },
  },
  [locale, environment, presence({ parts: ["content", "backdrop", "spotlight"], gate: ["positioner"] })],
)

export const useTour = Tour.useMachine
export const useTourContext = Tour.useContext
export type UseTourProps = NonNullable<Parameters<typeof useTour>[0]>
export type UseTourReturn = ReturnType<typeof useTour>

export interface TourRootBaseProps {
  /** The value of `useTour`. */
  tour: UseTourReturn
}

export const TourRootBase = defineComponent({
  name: "TourRootBase",
  inheritAttrs: false,
  props: { tour: { type: Object as PropType<UseTourReturn>, required: true } },
  setup(props, { attrs, slots }) {
    return () => h(Tour.RootProvider as Component, { ...attrs, value: props.tour }, slots)
  },
}) as unknown as PartComponent<
  Omit<InstanceType<typeof Tour.RootProvider>["$props"], "value"> & TourRootBaseProps,
  { default?: () => any }
>

export const TourBackdropBase = defineComponent({
  name: "TourBackdropBase",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const { api } = Tour.useContext()!
    return () => h(Tour.Backdrop as Component, { hidden: api.value.step?.backdrop ? undefined : true, ...attrs }, slots)
  },
}) as unknown as typeof Tour.Backdrop

export const TourSpotlightBase = defineComponent({
  name: "TourSpotlightBase",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const { api } = Tour.useContext()!
    return () =>
      h(Tour.Spotlight as Component, { hidden: api.value.step?.target?.() ? undefined : true, ...attrs }, slots)
  },
}) as unknown as typeof Tour.Spotlight

export const TourArrowBase = defineComponent({
  name: "TourArrowBase",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const { api } = Tour.useContext()!
    return () => (api.value.step?.arrow ? h(Tour.Arrow as Component, attrs, slots) : null)
  },
}) as unknown as typeof Tour.Arrow

export const TourTitleBase = defineComponent({
  name: "TourTitleBase",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const { api } = Tour.useContext()!
    return () => h(Tour.Title as Component, attrs, () => slots.default?.() ?? api.value.step?.title)
  },
}) as unknown as typeof Tour.Title

export const TourDescriptionBase = defineComponent({
  name: "TourDescriptionBase",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const { api } = Tour.useContext()!
    return () => h(Tour.Description as Component, attrs, () => slots.default?.() ?? api.value.step?.description)
  },
}) as unknown as typeof Tour.Description

export const TourProgressTextBase = defineComponent({
  name: "TourProgressTextBase",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const { api } = Tour.useContext()!
    return () => h(Tour.ProgressText as Component, attrs, () => slots.default?.() ?? api.value.getProgressText())
  },
}) as unknown as typeof Tour.ProgressText

export const TourActionTriggerBase = defineComponent({
  name: "TourActionTriggerBase",
  inheritAttrs: false,
  props: { action: { type: Object as PropType<machine.StepAction>, required: true } },
  setup(props, { attrs, slots }) {
    return () =>
      h(
        Tour.ActionTrigger as Component,
        { ...attrs, action: props.action },
        () => slots.default?.() ?? props.action.label,
      )
  },
}) as unknown as typeof Tour.ActionTrigger

export interface TourActionsProps {}

/** Renders from the step's actions: `<Tour.Actions v-slot="actions">`. */
export const TourActions = defineComponent({
  name: "TourActions",
  setup(_, { slots }) {
    const { api } = Tour.useContext()!
    return () => slots.default?.(api.value.step?.actions ?? [])
  },
}) as unknown as PartComponent<TourActionsProps, { default?: (actions: machine.StepAction[]) => any }>

export interface WaitForEventOptions extends AddEventListenerOptions {
  /** Whether the event counts. */
  predicate?: ((element: HTMLElement) => boolean) | undefined
}

/** A promise for the next `event` on the target, and a function that stops waiting, for a step's `effect`. */
export function waitForEvent<K extends keyof HTMLElementEventMap>(
  target: (() => HTMLElement | null | undefined) | undefined,
  event: K,
  { predicate, ...options }: WaitForEventOptions = {},
): [Promise<HTMLElementEventMap[K]>, VoidFunction] {
  const abort = new AbortController()
  const promise = new Promise<HTMLElementEventMap[K]>((resolve) => {
    const element = target?.()
    element?.addEventListener(
      event,
      (details) => {
        if (predicate && !predicate(element)) return
        abort.abort()
        resolve(details)
      },
      { ...options, signal: abort.signal },
    )
  })
  return [promise, () => abort.abort()]
}
