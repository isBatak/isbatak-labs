import { ark, type HTMLArkProps, usePresence, type UsePresenceProps } from "@isbatak/ark-kit/vue"
import {
  type Component,
  type ComponentPublicInstance,
  defineComponent,
  type FunctionalComponent,
  h,
  type PropType,
} from "vue"

import { elementOf } from "../../utils/element-of"

export interface PresenceProps extends HTMLArkProps<"div">, UsePresenceProps {}

const optionalBoolean = { type: Boolean, default: undefined }
const optionalListener = { type: Function as PropType<() => void>, default: undefined }

export const Presence = defineComponent({
  name: "Presence",
  inheritAttrs: false,
  props: {
    immediate: optionalBoolean,
    lazyMount: optionalBoolean,
    onEnterComplete: optionalListener,
    onExitComplete: optionalListener,
    present: optionalBoolean,
    skipAnimationOnMount: optionalBoolean,
    unmountOnExit: optionalBoolean,
  },
  setup(props, { attrs, slots }) {
    const presence = usePresence(() => ({ ...props }))
    const setNode = (target: Element | ComponentPublicInstance | null) => presence.ref(elementOf(target))
    return () =>
      presence.unmounted.value
        ? null
        : h(ark.div as Component, { ...presence.presenceProps.value, ...attrs, ref: setNode }, slots)
  },
}) as unknown as FunctionalComponent<PresenceProps>
