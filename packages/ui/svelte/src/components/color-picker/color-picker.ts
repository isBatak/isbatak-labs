import type { ComponentProps } from "svelte"
import { ColorPicker } from "./color-picker-parts"

export const ColorPickerHiddenInput = ColorPicker.HiddenInput
export type ColorPickerHiddenInputProps = ComponentProps<typeof ColorPicker.HiddenInput>

export const ColorPickerContext = ColorPicker.Context
export type ColorPickerContextProps = ComponentProps<typeof ColorPicker.Context>

export const useColorPicker = ColorPicker.useMachine
export const useColorPickerContext = ColorPicker.useContext
export type UseColorPickerProps = Exclude<Parameters<typeof useColorPicker>[0], () => unknown>
export type UseColorPickerReturn = ReturnType<typeof useColorPicker>
