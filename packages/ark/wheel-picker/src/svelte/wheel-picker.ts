import { createParts, definePrimitive } from "@isbatak/ark-kit/svelte"
import { anatomy, itemProps } from "@isbatak/zag-wheel-picker"
import { connect, machine, props } from "../machine.js"
import type { ComponentProps } from "svelte"

const parts = createParts(definePrimitive({ anatomy, machine, connect, props, itemProps }), {
  root: "div",
  label: "span",
  control: "div",
  viewport: "div",
  itemGroup: "div",
  item: "div",
  highlight: "div",
  hiddenInput: "input",
})

export const WheelPickerRoot = parts.Root
export type WheelPickerRootProps = ComponentProps<typeof WheelPickerRoot>

export const WheelPickerRootProvider = parts.RootProvider
export type WheelPickerRootProviderProps = ComponentProps<typeof WheelPickerRootProvider>

export const WheelPickerLabel = parts.Label
export type WheelPickerLabelProps = ComponentProps<typeof WheelPickerLabel>

export const WheelPickerControl = parts.Control
export type WheelPickerControlProps = ComponentProps<typeof WheelPickerControl>

export const WheelPickerViewport = parts.Viewport
export type WheelPickerViewportProps = ComponentProps<typeof WheelPickerViewport>

export const WheelPickerItemGroup = parts.ItemGroup
export type WheelPickerItemGroupProps = ComponentProps<typeof WheelPickerItemGroup>

export const WheelPickerItem = parts.Item
export type WheelPickerItemProps = ComponentProps<typeof WheelPickerItem>

export const WheelPickerHighlight = parts.Highlight
export type WheelPickerHighlightProps = ComponentProps<typeof WheelPickerHighlight>

export const WheelPickerHiddenInput = parts.HiddenInput
export type WheelPickerHiddenInputProps = ComponentProps<typeof WheelPickerHiddenInput>

export const WheelPickerContext = parts.Context
export type WheelPickerContextProps = ComponentProps<typeof WheelPickerContext>

export const useWheelPicker = parts.useMachine
export type UseWheelPickerProps = Exclude<Parameters<typeof useWheelPicker>[0], () => unknown>
export type UseWheelPickerReturn = ReturnType<typeof useWheelPicker>

export const useWheelPickerContext = parts.useContext
