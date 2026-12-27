import { ark, type HTMLArkProps } from "@isbatak/ark-kit/solid"
import { type FocusTrapOptions, trapFocus } from "@zag-js/dom-query/focus-trap"
import { createEffect, createMemo, omit, untrack } from "solid-js"

import { pick } from "../../pick"

const trapKeys = [
  "fallbackFocus",
  "initialFocus",
  "onActivate",
  "onDeactivate",
  "persistentElements",
  "returnFocusOnDeactivate",
  "setReturnFocus",
] as const satisfies readonly (keyof FocusTrapOptions)[]

export interface FocusTrapProps extends HTMLArkProps<"div">, Pick<FocusTrapOptions, (typeof trapKeys)[number]> {
  /** Whether focus can leave. */
  disabled?: boolean | undefined
}

export function FocusTrap(props: FocusTrapProps) {
  let element!: HTMLDivElement
  const rest = omit(props, "disabled", ...trapKeys)
  const active = createMemo(() => !props.disabled)

  createEffect(active, (active) => {
    if (!active) return
    const release = trapFocus(element, { ...pick(props, trapKeys) })
    return () => void release()
  })

  return <ark.div {...rest} ref={[(node: HTMLDivElement) => (element = node), untrack(() => props.ref)]} />
}
