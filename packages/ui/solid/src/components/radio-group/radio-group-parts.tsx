import { ark, createParts, defineTrait, environment, field, type HTMLArkProps, locale } from "@isbatak/ark-kit/solid"
import { resizeObserverBorderBox } from "@zag-js/dom-query/observe"
import * as machine from "@zag-js/radio-group"
import { isServer, type JSX } from "@solidjs/web"
import { createEffect, createMemo, createSignal, isHydrating, omit, onSettled, untrack } from "solid-js"

const beforeHydration = defineTrait({
  name: "beforeHydration",
  useScope: () => {
    const [before, setBefore] = createSignal(isServer || isHydrating())
    onSettled(() => void setBefore(false))
    return before
  },
  part: (part, { state }) =>
    part === "item"
      ? {
          get props() {
            return state?.() ? { "data-ssr": "" } : undefined
          },
        }
      : undefined,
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

export type RadioIndicatorProps = HTMLArkProps<"div">

/** A box over the checked item, which moves when another one is checked. */
export function RadioIndicator(props: RadioIndicatorProps) {
  const group = RadioGroup.useContext()
  if (!group) throw new Error("The indicator must be inside a radio group")
  const rest = omit(props, "style", "ref")
  const value = createMemo(() => group.api().value)
  const [rect, setRect] = createSignal<IndicatorRect | null>(null)
  let indicator!: HTMLDivElement
  let placed = false

  createEffect(value, () => {
    const root = indicator.closest<HTMLElement>("[data-radio-group-root]")
    const item = root?.querySelector<HTMLElement>("[data-radio-group-item][data-state=checked]")
    if (!root || !item) {
      placed = false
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
    measure(!placed)
    placed = true
    const stopItem = resizeObserverBorderBox.observe(item, () => measure(true))
    const stopRoot = resizeObserverBorderBox.observe(root, () => measure(true))
    return () => {
      stopItem()
      stopRoot()
    }
  })

  const box = () => {
    const current = rect()
    return (
      current && {
        "--left": `${current.left}px`,
        "--top": `${current.top}px`,
        "--width": `${current.width}px`,
        "--height": `${current.height}px`,
      }
    )
  }

  return (
    <ark.div
      data-radio-group-indicator=""
      data-orientation={group.api().getRootState().orientation}
      data-disabled={group.api().getRootState().disabled ? "" : undefined}
      data-instant={rect()?.instant ? "" : undefined}
      hidden={!rect()}
      {...rest}
      ref={[(node: HTMLDivElement) => (indicator = node), untrack(() => props.ref)]}
      style={{
        position: "absolute",
        left: "var(--left)",
        top: "var(--top)",
        ...box(),
        ...(props.style as JSX.CSSProperties | undefined),
      }}
    />
  )
}
