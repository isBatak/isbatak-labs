"use client"

import { createParts, environment, locale, presence } from "@isbatak/ark-kit/react"
import * as machine from "@zag-js/tour"
import type { ComponentProps, ReactNode } from "react"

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

export function TourRootBase({ tour, ...props }: TourRootBaseProps) {
  return <Tour.RootProvider {...props} value={tour} />
}

const useTourStep = () => Tour.useContext()!.api.step

export function TourBackdropBase(props: ComponentProps<typeof Tour.Backdrop>) {
  return <Tour.Backdrop {...(!useTourStep()?.backdrop && { hidden: true })} {...props} />
}

export function TourSpotlightBase(props: ComponentProps<typeof Tour.Spotlight>) {
  return <Tour.Spotlight {...(!useTourStep()?.target?.() && { hidden: true })} {...props} />
}

export function TourArrowBase(props: ComponentProps<typeof Tour.Arrow>) {
  return useTourStep()?.arrow ? <Tour.Arrow {...props} /> : null
}

export function TourTitleBase({ children, ...props }: ComponentProps<typeof Tour.Title>) {
  const title = useTourStep()?.title
  return <Tour.Title {...props}>{children || title}</Tour.Title>
}

export function TourDescriptionBase({ children, ...props }: ComponentProps<typeof Tour.Description>) {
  const description = useTourStep()?.description
  return <Tour.Description {...props}>{children || description}</Tour.Description>
}

export function TourProgressTextBase({ children, ...props }: ComponentProps<typeof Tour.ProgressText>) {
  const { api } = Tour.useContext()!
  return <Tour.ProgressText {...props}>{children || api.getProgressText()}</Tour.ProgressText>
}

export function TourActionTriggerBase({ children, ...props }: ComponentProps<typeof Tour.ActionTrigger>) {
  return <Tour.ActionTrigger {...props}>{children || props.action.label}</Tour.ActionTrigger>
}

export interface TourActionsProps {
  children: (actions: machine.StepAction[]) => ReactNode
}

export function TourActions({ children }: TourActionsProps) {
  return children(useTourStep()?.actions ?? [])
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
