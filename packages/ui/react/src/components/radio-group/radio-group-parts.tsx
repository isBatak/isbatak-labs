"use client"

import { createParts, defineTrait, environment, field, locale } from "@isbatak/ark-kit/react"
import { ark, type HTMLArkProps } from "@isbatak/ark-kit/react/factory"
import { resizeObserverBorderBox } from "@zag-js/dom-query/observe"
import * as machine from "@zag-js/radio-group"
import {
  type CSSProperties,
  type Ref,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react"

const subscribe = () => () => {}

const beforeHydration = defineTrait({
  name: "beforeHydration",
  useScope: () =>
    useSyncExternalStore(
      subscribe,
      () => false,
      () => true,
    ),
  part: (part, { state }) => (part === "item" && state ? { props: { "data-ssr": "" } } : undefined),
})

export const RadioGroup = createParts(
  machine,
  {
    root: "div",
    label: "span",
    item: { tag: "label", scope: true },
    itemText: { tag: "span", from: "item" },
    itemControl: { tag: "div", from: "item" },
    itemHiddenInput: { tag: "input", from: "item" },
  },
  [locale, environment, field({ ids: (ids) => ({ label: ids.label }) }), beforeHydration],
)

interface IndicatorRect {
  left: number
  top: number
  width: number
  height: number
  instant: boolean
}

export interface RadioIndicatorProps extends HTMLArkProps<"div"> {
  ref?: Ref<HTMLDivElement> | undefined
}

/** A box over the checked item, which moves when another one is checked. */
export function RadioIndicator({ ref, style, ...props }: RadioIndicatorProps) {
  const group = RadioGroup.useContext()
  if (!group) throw new Error("The indicator must be inside a radio group")
  const { value, getRootState } = group.api
  const { orientation, disabled } = getRootState()
  const indicatorRef = useRef<HTMLDivElement>(null)
  const placed = useRef(false)
  const [rect, setRect] = useState<IndicatorRect | null>(null)
  useImperativeHandle(ref, () => indicatorRef.current!, [])

  useLayoutEffect(() => {
    const root = indicatorRef.current?.closest<HTMLElement>("[data-radio-group-root]")
    const item = root?.querySelector<HTMLElement>("[data-radio-group-item][data-state=checked]")
    if (!root || !item) {
      placed.current = false
      setRect(null)
      return
    }
    const measure = (instant: boolean) =>
      setRect((previous) => {
        const next = {
          left: item.offsetLeft,
          top: item.offsetTop,
          width: item.offsetWidth,
          height: item.offsetHeight,
        }
        const same =
          previous?.left === next.left &&
          previous.top === next.top &&
          previous.width === next.width &&
          previous.height === next.height
        return same ? previous : { ...next, instant }
      })
    measure(!placed.current)
    placed.current = true
    const stopItem = resizeObserverBorderBox.observe(item, () => measure(true))
    const stopRoot = resizeObserverBorderBox.observe(root, () => measure(true))
    return () => {
      stopItem()
      stopRoot()
    }
  }, [value])

  const box = rect && {
    "--left": `${rect.left}px`,
    "--top": `${rect.top}px`,
    "--width": `${rect.width}px`,
    "--height": `${rect.height}px`,
  }
  return (
    <ark.div
      data-radio-group-indicator=""
      data-orientation={orientation}
      data-disabled={disabled ? "" : undefined}
      data-instant={rect?.instant ? "" : undefined}
      hidden={!rect}
      {...props}
      ref={indicatorRef}
      style={{ position: "absolute", left: "var(--left)", top: "var(--top)", ...box, ...style } as CSSProperties}
    />
  )
}
