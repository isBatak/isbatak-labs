import { ark } from "@isbatak/ark-kit/solid"
import { alert } from "@isbatak/panda-ds/recipes"
import { createSlotRecipeContext } from "@isbatak/solid-ui/jsx"
import type { ComponentProps } from "@solidjs/web"
import { createContext, omit, useContext } from "solid-js"

import { Icon, type IconProps } from "../icon/icon"

type AlertStatus = "info" | "warning" | "success" | "error" | "neutral"

const AlertStatusContext = createContext<() => AlertStatus>(() => "info" as AlertStatus)

const { withProvider, withContext, PropsProvider } = createSlotRecipeContext(alert)

const StyledAlertRoot = withProvider(ark.div, "root", { defaultProps: { role: "alert" } })
export type AlertRootProps = ComponentProps<typeof StyledAlertRoot>

export function AlertRoot(props: AlertRootProps) {
  return (
    <AlertStatusContext value={() => (typeof props.status === "string" ? props.status : "info") as AlertStatus}>
      <StyledAlertRoot {...props} />
    </AlertStatusContext>
  )
}

export const AlertPropsProvider = PropsProvider

export const AlertContent = withContext(ark.div, "content")
export type AlertContentProps = ComponentProps<typeof AlertContent>

export const AlertTitle = withContext(ark.div, "title")
export type AlertTitleProps = ComponentProps<typeof AlertTitle>

export const AlertDescription = withContext(ark.div, "description")
export type AlertDescriptionProps = ComponentProps<typeof AlertDescription>

const statusIcons: Record<AlertStatus, IconProps["name"]> = {
  info: "info-circle",
  warning: "warning",
  success: "check-circle",
  error: "error",
  neutral: "info-circle",
}

const StyledAlertIndicator = withContext(ark.span, "indicator")
export type AlertIndicatorProps = ComponentProps<typeof StyledAlertIndicator>

export function AlertIndicator(props: AlertIndicatorProps) {
  const status = useContext(AlertStatusContext)
  const rest = omit(props, "children")
  return (
    <StyledAlertIndicator {...rest}>{props.children ?? <Icon name={statusIcons[status()]} />}</StyledAlertIndicator>
  )
}
