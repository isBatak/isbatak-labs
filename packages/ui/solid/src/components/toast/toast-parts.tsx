import { createParts, definePrimitive, environment, locale } from "@isbatak/ark-kit/solid"
import { styled } from "@isbatak/solid-ui/jsx"
import * as machine from "@zag-js/toast"
import type { ComponentProps, JSX } from "@solidjs/web"
import { type Accessor, createContext, For, omit, useContext } from "solid-js"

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

const ToastScopeContext = createContext<ToastScope | null>(null)

export const useToastContext = () => useContext(ToastScopeContext) ?? undefined

export function ToastRootBase(props: Omit<ComponentProps<typeof Toast.RootProvider>, "value">) {
  const scope = useToastContext()
  if (!scope) throw new Error("Toast.Root must be inside a Toaster")
  const rest = omit(props, "children")
  return (
    <Toast.RootProvider {...rest} value={scope}>
      <Toast.GhostBefore />
      {props.children}
      <Toast.GhostAfter />
    </Toast.RootProvider>
  )
}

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

type RenderToast = (toast: Accessor<machine.Options<JSX.Element>>) => JSX.Element

export interface ToasterBaseProps extends Omit<ComponentProps<typeof StyledGroup>, "children"> {
  /** The value of `createToaster`. */
  toaster: machine.Store
  dir?: "ltr" | "rtl" | undefined
  children: RenderToast
}

export function ToasterBase(props: ToasterBaseProps) {
  const rest = omit(props, "toaster", "dir", "children")
  return (
    <Group.Root store={props.toaster} dir={props.dir}>
      <StyledGroup {...rest}>
        <Toasts render={props.children} />
      </StyledGroup>
    </Group.Root>
  )
}

function Toasts(props: { render: RenderToast }) {
  const { api, service } = Group.useContext()!
  return (
    <For each={api().getToasts()} keyed={(toast) => toast.id}>
      {(toast, index) => (
        <ToastActor toast={{ ...toast(), parent: service, index: index() }}>{props.render(toast)}</ToastActor>
      )}
    </For>
  )
}

function ToastActor(props: { toast: machine.Props; children: JSX.Element }) {
  const scope = Toast.useMachine(() => props.toast)
  return <ToastScopeContext value={scope}>{props.children}</ToastScopeContext>
}
