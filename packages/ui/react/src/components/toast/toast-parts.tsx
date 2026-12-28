"use client"

import { createParts, definePrimitive, environment, locale } from "@isbatak/ark-kit/react"
import { styled } from "@isbatak/panda-ds/jsx"
import * as machine from "@zag-js/toast"
import { type ComponentProps, createContext, type ReactNode, useContext } from "react"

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

const ToastScopeContext = createContext<ToastScope | undefined>(undefined)

export const useToastContext = () => useContext(ToastScopeContext)

export function ToastRootBase({ children, ...props }: Omit<ComponentProps<typeof Toast.RootProvider>, "value">) {
  const scope = useToastContext()
  if (!scope) throw new Error("Toast.Root must be inside a Toaster")
  return (
    <Toast.RootProvider {...props} value={scope}>
      <Toast.GhostBefore />
      {children}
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

type RenderToast = (toast: machine.Options<ReactNode>) => ReactNode

export interface ToasterBaseProps extends Omit<ComponentProps<typeof StyledGroup>, "children"> {
  /** The value of `createToaster`. */
  toaster: machine.Store
  dir?: "ltr" | "rtl" | undefined
  children: RenderToast
}

export function ToasterBase({ toaster, dir, children, ...props }: ToasterBaseProps) {
  return (
    <Group.Root store={toaster} dir={dir}>
      <StyledGroup {...props}>
        <Toasts render={children} />
      </StyledGroup>
    </Group.Root>
  )
}

function Toasts({ render }: { render: RenderToast }) {
  const { api, service } = Group.useContext()!
  return api.getToasts().map((toast, index) => (
    <ToastActor key={toast.id} toast={{ ...toast, parent: service, index }}>
      {render(toast)}
    </ToastActor>
  ))
}

function ToastActor({ toast, children }: { toast: machine.Props; children: ReactNode }) {
  return <ToastScopeContext.Provider value={Toast.useMachine(toast)}>{children}</ToastScopeContext.Provider>
}
