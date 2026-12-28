"use client"

import { ark, type HTMLArkProps } from "@isbatak/ark-kit/react/factory"
import { type FocusTrapOptions, trapFocus } from "@zag-js/dom-query/focus-trap"
import { type Ref, useImperativeHandle, useLayoutEffect, useRef } from "react"

type TrapOptions = Pick<
  FocusTrapOptions,
  | "fallbackFocus"
  | "initialFocus"
  | "onActivate"
  | "onDeactivate"
  | "persistentElements"
  | "returnFocusOnDeactivate"
  | "setReturnFocus"
>

export interface FocusTrapProps extends HTMLArkProps<"div">, TrapOptions {
  /** Whether focus can leave. */
  disabled?: boolean | undefined
  ref?: Ref<HTMLDivElement> | undefined
}

export function FocusTrap({
  disabled,
  fallbackFocus,
  initialFocus,
  onActivate,
  onDeactivate,
  persistentElements,
  ref,
  returnFocusOnDeactivate,
  setReturnFocus,
  ...props
}: FocusTrapProps) {
  const elementRef = useRef<HTMLDivElement>(null)
  const options = useRef<TrapOptions>({})
  options.current = {
    fallbackFocus,
    initialFocus,
    onActivate,
    onDeactivate,
    persistentElements,
    returnFocusOnDeactivate,
    setReturnFocus,
  }
  useImperativeHandle(ref, () => elementRef.current!, [])

  useLayoutEffect(() => {
    if (disabled || !elementRef.current) return
    const release = trapFocus(elementRef.current, options.current)
    return () => release()
  }, [disabled])

  return <ark.div {...props} ref={elementRef} />
}
