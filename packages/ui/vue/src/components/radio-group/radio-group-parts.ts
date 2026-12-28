import {
  ark,
  createParts,
  defineTrait,
  environment,
  field,
  type HTMLArkProps,
  locale,
  type PartComponent,
  type PolymorphicSlots,
} from "@isbatak/ark-kit/vue"
import { resizeObserverBorderBox } from "@zag-js/dom-query/observe"
import * as machine from "@zag-js/radio-group"
import {
  type Component,
  type ComponentPublicInstance,
  defineComponent,
  h,
  onMounted,
  ref,
  shallowRef,
  watch,
} from "vue"

import { elementOf } from "../../utils/element-of"

const beforeHydration = defineTrait({
  name: "beforeHydration",
  useScope: () => {
    const before = ref(true)
    onMounted(() => (before.value = false))
    return before
  },
  part: (part, { state }) =>
    part === "item" ? () => (state?.value ? { props: { "data-ssr": "" } } : undefined) : undefined,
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
export const RadioIndicator = defineComponent({
  name: "RadioIndicator",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const group = RadioGroup.useContext()
    if (!group) throw new Error("The indicator must be inside a radio group")
    const { api } = group
    const indicator = shallowRef<HTMLElement | null>(null)
    const rect = shallowRef<IndicatorRect | null>(null)
    let placed = false

    watch(
      [indicator, () => api.value.value] as const,
      ([node], _previous, onCleanup) => {
        const root = node?.closest<HTMLElement>("[data-radio-group-root]")
        const item = root?.querySelector<HTMLElement>("[data-radio-group-item][data-state=checked]")
        if (!root || !item) {
          placed = false
          rect.value = null
          return
        }
        const measure = (instant: boolean) => {
          const previous = rect.value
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
          if (!same) rect.value = { ...next, instant }
        }
        measure(!placed)
        placed = true
        const stopItem = resizeObserverBorderBox.observe(item, () => measure(true))
        const stopRoot = resizeObserverBorderBox.observe(root, () => measure(true))
        onCleanup(() => {
          stopItem()
          stopRoot()
        })
      },
      { flush: "post" },
    )

    const setIndicator = (target: Element | ComponentPublicInstance | null) => {
      indicator.value = elementOf(target)
    }

    return () => {
      const { orientation, disabled } = api.value.getRootState()
      const box = rect.value
      return h(
        ark.div as Component,
        {
          "data-radio-group-indicator": "",
          "data-orientation": orientation,
          "data-disabled": disabled ? "" : undefined,
          "data-instant": box?.instant ? "" : undefined,
          hidden: !box,
          ...attrs,
          ref: setIndicator,
          style: [
            { position: "absolute", left: "var(--left)", top: "var(--top)" },
            box && {
              "--left": `${box.left}px`,
              "--top": `${box.top}px`,
              "--width": `${box.width}px`,
              "--height": `${box.height}px`,
            },
            attrs.style,
          ],
        },
        slots,
      )
    }
  },
}) as unknown as PartComponent<RadioIndicatorProps, PolymorphicSlots>
