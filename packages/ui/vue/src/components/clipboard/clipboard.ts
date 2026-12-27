import { ark, createParts, environment } from "@isbatak/ark-kit/vue"
import * as machine from "@zag-js/clipboard"
import { clipboard } from "@isbatak/panda-ds/recipes"
import { createSlotRecipeContext } from "@isbatak/vue-ui/jsx"
import { type Component, defineComponent, type FunctionalComponent, h } from "vue"
import type { ComponentProps } from "vue-component-type-helpers"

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
export type ClipboardIndicatorProps = Omit<ComponentProps<typeof StyledClipboardIndicator>, "copied">

export const ClipboardIndicator = defineComponent({
  name: "ClipboardIndicator",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const { api } = Clipboard.useContext()!
    return () => {
      const { copied } = api.value
      return h(StyledClipboardIndicator as Component, { ...attrs, copied }, () =>
        copied ? slots.copied?.() : slots.default?.(),
      )
    }
  },
}) as unknown as FunctionalComponent<ClipboardIndicatorProps>

const StyledClipboardValueText = withContext(ark.span, "valueText")
export type ClipboardValueTextProps = ComponentProps<typeof StyledClipboardValueText>

export const ClipboardValueText = defineComponent({
  name: "ClipboardValueText",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const { api } = Clipboard.useContext()!
    return () => h(StyledClipboardValueText as Component, attrs, () => slots.default?.() ?? api.value.value)
  },
}) as unknown as typeof StyledClipboardValueText

export const ClipboardContext = Clipboard.Context

export const useClipboard = Clipboard.useMachine
export const useClipboardContext = Clipboard.useContext
export type UseClipboardProps = NonNullable<Parameters<typeof useClipboard>[0]>
export type UseClipboardReturn = ReturnType<typeof useClipboard>
