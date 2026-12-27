import {
  createParts,
  definePrimitive,
  environment,
  locale,
  type PartComponent,
  type PolymorphicSlots,
} from "@isbatak/ark-kit/vue"
import { styled } from "@isbatak/vue-ui/jsx"
import * as machine from "@zag-js/toast"
import {
  type Component,
  defineComponent,
  h,
  inject,
  type InjectionKey,
  type PropType,
  provide,
  type VNodeChild,
} from "vue"
import type { ComponentProps } from "vue-component-type-helpers"

export const createToaster = machine.createStore
export type CreateToasterProps = machine.StoreProps
export type CreateToasterReturn = machine.Store

export const Toast = createParts(
  machine,
  {
    root: "div",
    content: "div",
    title: "div",
    description: "div",
    actionTrigger: "button",
    closeTrigger: "button",
    ghostBefore: "div",
    ghostAfter: "div",
  },
  [environment],
)

type ToastScope = ReturnType<typeof Toast.useMachine>

const ToastScopeKey: InjectionKey<ToastScope> = Symbol("ToastScope")

export const useToastContext = () => inject(ToastScopeKey, undefined)

export const ToastRootBase = defineComponent({
  name: "ToastRootBase",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const scope = useToastContext()
    if (!scope) throw new Error("Toast.Root must be inside a Toaster")
    return () =>
      h(Toast.RootProvider as Component, { ...attrs, value: scope }, () => [
        h(Toast.GhostBefore as Component),
        slots.default?.(),
        h(Toast.GhostAfter as Component),
      ])
  },
}) as unknown as PartComponent<Omit<ComponentProps<typeof Toast.RootProvider>, "value">, PolymorphicSlots>

const Group = createParts(
  definePrimitive({
    name: "toaster",
    machine: machine.group.machine,
    connect: machine.group.connect,
    props: ["id", "dir", "getRootNode", "store"],
  }),
  { group: { tag: "div", props: ["label"] } },
  [locale, environment],
)

const StyledGroup = styled(Group.Group, { base: { zIndex: "toast" } })

const ToastActor = defineComponent({
  name: "ToastActor",
  props: { toast: { type: Object as PropType<machine.Props>, required: true } },
  setup(props, { slots }) {
    provide(
      ToastScopeKey,
      Toast.useMachine(() => props.toast),
    )
    return () => slots.default?.()
  },
})

export type ToastOptions = machine.Options<VNodeChild>

const Toasts = defineComponent({
  name: "Toasts",
  setup(_, { slots }) {
    const { api, service } = Group.useContext()!
    return () =>
      api.value
        .getToasts()
        .map((toast, index) =>
          h(ToastActor, { key: toast.id, toast: { ...toast, parent: service, index } }, () => slots.default?.(toast)),
        )
  },
})

export interface ToasterBaseProps extends Omit<ComponentProps<typeof StyledGroup>, "dir"> {
  /** The value of `createToaster`. */
  toaster: machine.Store
  dir?: "ltr" | "rtl" | undefined
}

export const ToasterBase = defineComponent({
  name: "ToasterBase",
  inheritAttrs: false,
  props: {
    toaster: { type: Object as PropType<machine.Store>, required: true },
    dir: { type: String as PropType<"ltr" | "rtl">, default: undefined },
  },
  setup(props, { attrs, slots }) {
    return () =>
      h(Group.Root as Component, { store: props.toaster, dir: props.dir }, () =>
        h(StyledGroup as Component, attrs, () => h(Toasts, null, slots)),
      )
  },
}) as unknown as PartComponent<ToasterBaseProps, { default?: (toast: ToastOptions) => VNodeChild }>
