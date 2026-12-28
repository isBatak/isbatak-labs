import type { ComponentProps } from "svelte"
import { AngleSlider } from "./angle-slider-parts"

export { default as AngleSliderRoot, type AngleSliderRootProps } from "./angle-slider-root.svelte"
export {
  default as AngleSliderRootProvider,
  type AngleSliderRootProviderProps,
} from "./angle-slider-root-provider.svelte"
export { default as AngleSliderLabel, type AngleSliderLabelProps } from "./angle-slider-label.svelte"
export { default as AngleSliderControl, type AngleSliderControlProps } from "./angle-slider-control.svelte"
export { default as AngleSliderThumb, type AngleSliderThumbProps } from "./angle-slider-thumb.svelte"
export { default as AngleSliderMarkerGroup, type AngleSliderMarkerGroupProps } from "./angle-slider-marker-group.svelte"
export { default as AngleSliderMarker, type AngleSliderMarkerProps } from "./angle-slider-marker.svelte"
export { default as AngleSliderValueText, type AngleSliderValueTextProps } from "./angle-slider-value-text.svelte"

export const AngleSliderHiddenInput = AngleSlider.HiddenInput
export type AngleSliderHiddenInputProps = ComponentProps<typeof AngleSlider.HiddenInput>

export const AngleSliderContext = AngleSlider.Context
export type AngleSliderContextProps = ComponentProps<typeof AngleSlider.Context>

export const useAngleSlider = AngleSlider.useMachine
export const useAngleSliderContext = AngleSlider.useContext
export type UseAngleSliderProps = Exclude<Parameters<typeof useAngleSlider>[0], () => unknown>
export type UseAngleSliderReturn = ReturnType<typeof useAngleSlider>
