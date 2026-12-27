import { createParts, environment, locale, presence } from "@isbatak/ark-kit/solid"
import * as machine from "@zag-js/tour"
import type { ComponentProps, JSX } from "@solidjs/web"
import { type Accessor, omit, Show, untrack } from "solid-js"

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

export interface TourRootBaseProps extends Omit<ComponentProps<typeof Tour.RootProvider>, "value"> {
  /** The value of `useTour`. */
  tour: UseTourReturn
}

export function TourRootBase(props: TourRootBaseProps) {
  const rest = omit(props, "tour")
  return <Tour.RootProvider {...rest} value={untrack(() => props.tour)} />
}

function useTourStep() {
  const { api } = Tour.useContext()!
  return () => api().step
}

export function TourBackdropBase(props: ComponentProps<typeof Tour.Backdrop>) {
  const step = useTourStep()
  return <Tour.Backdrop {...(step()?.backdrop ? {} : { hidden: true })} {...props} />
}

export function TourSpotlightBase(props: ComponentProps<typeof Tour.Spotlight>) {
  const step = useTourStep()
  return <Tour.Spotlight {...(step()?.target?.() ? {} : { hidden: true })} {...props} />
}

export function TourArrowBase(props: ComponentProps<typeof Tour.Arrow>) {
  const step = useTourStep()
  return (
    <Show when={step()?.arrow}>
      <Tour.Arrow {...props} />
    </Show>
  )
}

export function TourTitleBase(props: ComponentProps<typeof Tour.Title>) {
  const step = useTourStep()
  const rest = omit(props, "children")
  return <Tour.Title {...rest}>{props.children || step()?.title}</Tour.Title>
}

export function TourDescriptionBase(props: ComponentProps<typeof Tour.Description>) {
  const step = useTourStep()
  const rest = omit(props, "children")
  return <Tour.Description {...rest}>{props.children || step()?.description}</Tour.Description>
}

export function TourProgressTextBase(props: ComponentProps<typeof Tour.ProgressText>) {
  const { api } = Tour.useContext()!
  const rest = omit(props, "children")
  return <Tour.ProgressText {...rest}>{props.children || api().getProgressText()}</Tour.ProgressText>
}

export function TourActionTriggerBase(props: ComponentProps<typeof Tour.ActionTrigger>) {
  const rest = omit(props, "children")
  return <Tour.ActionTrigger {...rest}>{props.children || props.action.label}</Tour.ActionTrigger>
}

export interface TourActionsProps {
  children: (actions: Accessor<machine.StepAction[]>) => JSX.Element
}

export function TourActions(props: TourActionsProps) {
  const step = useTourStep()
  return props.children(() => step()?.actions ?? [])
}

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
