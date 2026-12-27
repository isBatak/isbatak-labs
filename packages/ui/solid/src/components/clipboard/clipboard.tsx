import { omit, Show } from "solid-js"
import { createParts, environment, ark } from "@isbatak/ark-kit/solid"
import * as machine from "@zag-js/clipboard"
import { clipboard } from "@isbatak/panda-ds/recipes"
import { createSlotRecipeContext } from "@isbatak/solid-ui/jsx"
import type { ComponentProps, JSX } from "@solidjs/web"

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
  copied?: JSX.Element | undefined
}

export function ClipboardIndicator(props: ClipboardIndicatorProps) {
  const { api } = useClipboardContext()!
  const rest = omit(props, "children", "copied")
  return (
    <StyledClipboardIndicator {...rest} copied={api().copied}>
      <Show when={api().copied} fallback={props.children}>
        {props.copied}
      </Show>
    </StyledClipboardIndicator>
  )
}

const StyledClipboardValueText = withContext(ark.span, "valueText")
export type ClipboardValueTextProps = ComponentProps<typeof StyledClipboardValueText>

export function ClipboardValueText(props: ClipboardValueTextProps) {
  const { api } = useClipboardContext()!
  return <StyledClipboardValueText {...props}>{props.children ?? api().value}</StyledClipboardValueText>
}

export const ClipboardContext = Clipboard.Context

export const useClipboard = Clipboard.useMachine
export const useClipboardContext = Clipboard.useContext
export type UseClipboardProps = NonNullable<Parameters<typeof useClipboard>[0]>
export type UseClipboardReturn = ReturnType<typeof useClipboard>
