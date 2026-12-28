import { createParts, environment, locale, presence } from "@isbatak/ark-kit/svelte"
import * as machine from "@zag-js/tour"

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
