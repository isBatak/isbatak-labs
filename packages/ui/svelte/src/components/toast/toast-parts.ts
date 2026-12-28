import { createParts, definePrimitive, environment, locale } from "@isbatak/ark-kit/svelte"
import * as machine from "@zag-js/toast"
import { getContext, setContext } from "svelte"

export const createToaster = machine.createStore
export type CreateToasterProps = machine.StoreProps
export type CreateToasterReturn = machine.Store
export type ToastOptions = machine.Options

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

const ToastScopeKey = Symbol("ToastScope")

export const provideToast = (scope: ToastScope) => setContext(ToastScopeKey, scope)

export const useToastContext = () => getContext<ToastScope | undefined>(ToastScopeKey)

export const ToastGroup = createParts(
  definePrimitive({
    name: "toaster",
    machine: machine.group.machine,
    connect: machine.group.connect,
    props: ["id", "dir", "getRootNode", "store"],
  }),
  { group: { tag: "div", props: ["label"] } },
  [locale, environment],
)
