import { ark, type HTMLArkProps, type PartComponent, type PolymorphicSlots } from "@isbatak/ark-kit/vue"
import { type FocusTrapOptions, trapFocus } from "@zag-js/dom-query/focus-trap"
import { type Component, type ComponentPublicInstance, defineComponent, h, shallowRef, watch } from "vue"

import { elementOf } from "../../utils/element-of"

const trapKeys = [
  "fallbackFocus",
  "initialFocus",
  "persistentElements",
  "returnFocusOnDeactivate",
  "setReturnFocus",
] as const satisfies readonly (keyof FocusTrapOptions)[]

export interface FocusTrapProps extends HTMLArkProps<"div">, Pick<FocusTrapOptions, (typeof trapKeys)[number]> {
  /** Whether focus can leave. */
  disabled?: boolean | undefined
  onActivate?: (() => void) | undefined
  onDeactivate?: (() => void) | undefined
}

export const FocusTrap = defineComponent({
  name: "FocusTrap",
  inheritAttrs: false,
  props: {
    disabled: Boolean,
    returnFocusOnDeactivate: { type: Boolean, default: undefined },
    fallbackFocus: null,
    initialFocus: null,
    persistentElements: null,
    setReturnFocus: null,
  },
  emits: ["activate", "deactivate"],
  setup(props, { attrs, emit, slots }) {
    const element = shallowRef<HTMLElement | null>(null)

    watch(
      () => (props.disabled ? null : element.value),
      (node, _, onCleanup) => {
        if (!node) return
        const options = trapKeys.flatMap((key) => (props[key] === undefined ? [] : [[key, props[key]] as const]))
        const release = trapFocus(node, {
          ...Object.fromEntries(options),
          onActivate: () => emit("activate"),
          onDeactivate: () => emit("deactivate"),
        })
        onCleanup(() => void release())
      },
      { flush: "post" },
    )

    const ref = (target: Element | ComponentPublicInstance | null) => {
      element.value = elementOf(target)
    }
    return () => h(ark.div as Component, { ...attrs, ref }, slots)
  },
}) as unknown as PartComponent<FocusTrapProps, PolymorphicSlots>
