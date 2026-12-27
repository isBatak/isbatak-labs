import { ark } from "@isbatak/ark-kit/solid"
import type { ComponentProps } from "@solidjs/web"
import { Match, omit, Show, Switch, children } from "solid-js"
import { createSlotRecipeContext } from "@isbatak/solid-ui/jsx"
import { toast } from "@isbatak/panda-ds/recipes"

import { Button } from "../button/button"
import { CloseButton } from "../button/close-button"
import { Icon } from "../icon/icon"
import { Spinner } from "../spinner/spinner"
import { createToaster, Toast, ToasterBase, type ToasterBaseProps, ToastRootBase, useToastContext } from "./toast-parts"

const { withProvider, withContext } = createSlotRecipeContext(toast)

export { createToaster }

export const ToastRoot = withProvider(ToastRootBase, "root")
export type ToastRootProps = ComponentProps<typeof ToastRoot>

export const ToastBody = withContext(Toast.Content, "body")
export type ToastBodyProps = ComponentProps<typeof ToastBody>

export const ToastTitle = withContext(Toast.Title, "title")
export type ToastTitleProps = ComponentProps<typeof ToastTitle>

export const ToastDescription = withContext(Toast.Description, "description")
export type ToastDescriptionProps = ComponentProps<typeof ToastDescription>

export const ToastActionTrigger = withContext(Toast.ActionTrigger, "actionTrigger")
export type ToastActionTriggerProps = ComponentProps<typeof ToastActionTrigger>

const StyledToastCloseTrigger = withContext(Toast.CloseTrigger, "closeTrigger")
export type ToastCloseTriggerProps = ComponentProps<typeof StyledToastCloseTrigger>

export function ToastCloseTrigger(props: ToastCloseTriggerProps) {
  const rest = omit(props, "children")
  const content = children(() => props.children)
  return (
    <Show
      when={content()}
      fallback={
        <StyledToastCloseTrigger asChild={(triggerProps) => <CloseButton {...triggerProps()} size="xs" />} {...rest} />
      }
    >
      <StyledToastCloseTrigger {...rest}>{content()}</StyledToastCloseTrigger>
    </Show>
  )
}

const typeIcons = {
  success: "check-circle",
  error: "error",
  info: "info-circle",
  warning: "warning",
} as const

const StyledToastIndicator = withContext(ark.span, "indicator")
export type ToastIndicatorProps = ComponentProps<typeof StyledToastIndicator>

export function ToastIndicator(props: ToastIndicatorProps) {
  const scope = useToastContext()
  const icon = () => typeIcons[scope?.api().type as keyof typeof typeIcons]
  const content = children(
    () =>
      props.children ?? (
        <Switch>
          <Match when={scope?.api().type === "loading"}>
            <Spinner size="sm" />
          </Match>
          <Match when={icon()}>{(name) => <Icon name={name()} />}</Match>
        </Switch>
      ),
  )
  return (
    <Show when={content()}>
      <StyledToastIndicator {...props}>{content()}</StyledToastIndicator>
    </Show>
  )
}

export type ToasterProps = Omit<ToasterBaseProps, "children"> & {
  /** Renders each toast. */
  children?: ToasterBaseProps["children"] | undefined
}

export function Toaster(props: ToasterProps) {
  const rest = omit(props, "children")
  const render: ToasterBaseProps["children"] = (toast) => (
    <ToastRoot>
      <ToastIndicator />
      <ToastBody>
        <Show when={toast().title}>
          <ToastTitle>{toast().title}</ToastTitle>
        </Show>
        <Show when={toast().description}>
          <ToastDescription>{toast().description}</ToastDescription>
        </Show>
      </ToastBody>
      <Show when={toast().action}>
        {(action) => (
          <ToastActionTrigger
            asChild={(triggerProps) => (
              <Button {...triggerProps()} size="sm" variant="outline">
                {action().label}
              </Button>
            )}
          />
        )}
      </Show>
      <Show when={toast().closable !== false}>
        <ToastCloseTrigger />
      </Show>
    </ToastRoot>
  )
  return <ToasterBase {...rest}>{props.children ?? render}</ToasterBase>
}
