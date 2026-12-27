export {
  SliderRoot,
  SliderRootProvider,
  SliderLabel,
  SliderValueText,
  SliderControl,
  SliderTrack,
  SliderRange,
  SliderThumb,
  SliderHiddenInput,
  SliderMarkerGroup,
  SliderMarker,
  SliderMarkerIndicator,
  SliderMarkerLabel,
  SliderDraggingIndicator,
  SliderThumbs,
  SliderMarks,
  SliderContext,
} from "./slider"

export type {
  SliderRootProps,
  SliderRootProviderProps,
  SliderLabelProps,
  SliderValueTextProps,
  SliderControlProps,
  SliderTrackProps,
  SliderRangeProps,
  SliderThumbProps,
  SliderHiddenInputProps,
  SliderMarkerGroupProps,
  SliderMarkerProps,
  SliderMarkerIndicatorProps,
  SliderMarkerLabelProps,
  SliderDraggingIndicatorProps,
  SliderThumbsProps,
  SliderMarksProps,
  SliderContextProps,
} from "./slider"

export { useSlider, useSliderContext } from "./slider"
export type { UseSliderProps, UseSliderReturn } from "./slider"
export type { ValueChangeDetails as SliderValueChangeDetails } from "@zag-js/slider"

export * as Slider from "./namespace"
