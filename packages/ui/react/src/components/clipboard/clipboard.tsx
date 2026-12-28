"use client"

import { createParts, environment } from "@isbatak/ark-kit/react"
import * as machine from "@zag-js/clipboard"
import { ark } from "@isbatak/ark-kit/react/factory"
import { clipboard } from "@isbatak/panda-ds/recipes"
import { createSlotRecipeContext } from "@isbatak/panda-ds/jsx"
import type { ComponentProps, ReactNode } from "react"

const Clipboard = createParts(
  machine,
  {
    root: "div",
    label: "label",
    control: "div",
    input: "input",
    trigger: "button",
    indicator: "div",
  },
  [environment],
)

const { withProvider, withContext } = createSlotRecipeContext(clipboard)

export const ClipboardRoot = withProvider(Clipboard.Root, "root")
export type ClipboardRootProps = ComponentProps<typeof ClipboardRoot>

export const ClipboardLabel = withContext(Clipboard.Label, "label")
export type ClipboardLabelProps = ComponentProps<typeof ClipboardLabel>

export const ClipboardControl = withContext(Clipboard.Control, "control")
export type ClipboardControlProps = ComponentProps<typeof ClipboardControl>

export const ClipboardInput = withContext(Clipboard.Input, "input")
export type ClipboardInputProps = ComponentProps<typeof ClipboardInput>

export const ClipboardTrigger = withContext(Clipboard.Trigger, "trigger")
export type ClipboardTriggerProps = ComponentProps<typeof ClipboardTrigger>

const StyledClipboardIndicator = withContext(Clipboard.Indicator, "indicator")
export type ClipboardIndicatorProps = Omit<ComponentProps<typeof StyledClipboardIndicator>, "copied"> & {
  /** Shown in place of the children right after copying. */
  copied?: ReactNode | undefined
}

export function ClipboardIndicator({ children, copied, ...props }: ClipboardIndicatorProps) {
  const isCopied = Boolean(useClipboardContext()?.api.copied)
  return (
    <StyledClipboardIndicator {...props} copied={isCopied}>
      {isCopied ? copied : children}
    </StyledClipboardIndicator>
  )
}

const StyledClipboardValueText = withContext(ark.span, "valueText")
export type ClipboardValueTextProps = ComponentProps<typeof StyledClipboardValueText>

export function ClipboardValueText({ children, ...props }: ClipboardValueTextProps) {
  const clipboard = useClipboardContext()
  return <StyledClipboardValueText {...props}>{children ?? clipboard?.api.value}</StyledClipboardValueText>
}

export const ClipboardContext = Clipboard.Context
export type ClipboardContextProps = ComponentProps<typeof ClipboardContext>

export const useClipboard = Clipboard.useMachine
export const useClipboardContext = Clipboard.useContext
export type UseClipboardProps = NonNullable<Parameters<typeof useClipboard>[0]>
export type UseClipboardReturn = ReturnType<typeof useClipboard>
