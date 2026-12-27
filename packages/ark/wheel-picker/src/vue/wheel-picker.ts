import { createParts, definePrimitive } from "@isbatak/ark-kit/vue"
import { anatomy, itemProps } from "@isbatak/zag-wheel-picker"
import { connect, machine, props } from "../machine"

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
export type WheelPickerRootProps = InstanceType<typeof WheelPickerRoot>["$props"]

export const WheelPickerRootProvider = parts.RootProvider
export type WheelPickerRootProviderProps = InstanceType<typeof WheelPickerRootProvider>["$props"]

export const WheelPickerLabel = parts.Label
export type WheelPickerLabelProps = InstanceType<typeof WheelPickerLabel>["$props"]

export const WheelPickerControl = parts.Control
export type WheelPickerControlProps = InstanceType<typeof WheelPickerControl>["$props"]

export const WheelPickerViewport = parts.Viewport
export type WheelPickerViewportProps = InstanceType<typeof WheelPickerViewport>["$props"]

export const WheelPickerItemGroup = parts.ItemGroup
export type WheelPickerItemGroupProps = InstanceType<typeof WheelPickerItemGroup>["$props"]

export const WheelPickerItem = parts.Item
export type WheelPickerItemProps = InstanceType<typeof WheelPickerItem>["$props"]

export const WheelPickerHighlight = parts.Highlight
export type WheelPickerHighlightProps = InstanceType<typeof WheelPickerHighlight>["$props"]

export const WheelPickerHiddenInput = parts.HiddenInput
export type WheelPickerHiddenInputProps = InstanceType<typeof WheelPickerHiddenInput>["$props"]

export const WheelPickerContext = parts.Context
export type WheelPickerContextProps = InstanceType<typeof WheelPickerContext>["$props"]

export const useWheelPicker = parts.useMachine
export type UseWheelPickerProps = NonNullable<Parameters<typeof useWheelPicker>[0]>
export type UseWheelPickerReturn = ReturnType<typeof useWheelPicker>

export const useWheelPickerContext = parts.useContext
