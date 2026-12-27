"use client"

import { createParts, environment, field, locale } from "@isbatak/ark-kit/react"
import { isFocusVisible, trackFocusVisible } from "@zag-js/dom-query/focus-visible"
import * as machine from "@zag-js/slider"
import { type ComponentProps, type ReactNode, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react"
import { createSlotRecipeContext } from "@isbatak/panda-ds/jsx"
import { slider } from "@isbatak/panda-ds/recipes"

const Slider = createParts(
  machine,
  {
    root: "div",
    label: "label",
    valueText: "span",
    control: "div",
    track: "div",
    range: "div",
    thumb: { tag: "div", scope: true },
    hiddenInput: { tag: "input", from: "thumb" },
    draggingIndicator: { tag: "span", from: "thumb" },
    markerGroup: "div",
    marker: "span",
  },
  [locale, environment, field({ ids: (ids) => ({ label: ids.label }) })],
)

const { withProvider, withContext } = createSlotRecipeContext(slider)

export const SliderRoot = withProvider(Slider.Root, "root", { forwardProps: ["orientation"] })
export type SliderRootProps = ComponentProps<typeof SliderRoot>

export const SliderRootProvider = withProvider(Slider.RootProvider, "root", { forwardProps: ["orientation"] })
export type SliderRootProviderProps = ComponentProps<typeof SliderRootProvider>

export const SliderLabel = withContext(Slider.Label, "label")
export type SliderLabelProps = ComponentProps<typeof SliderLabel>

function SliderValue({ children, ...props }: ComponentProps<typeof Slider.ValueText>) {
  const slider = Slider.useContext()!.api
  return <Slider.ValueText {...props}>{children ?? slider.value.join(", ")}</Slider.ValueText>
}

export const SliderValueText = withContext(SliderValue, "valueText")
export type SliderValueTextProps = ComponentProps<typeof SliderValueText>

export const SliderControl = withContext(Slider.Control, "control")
export type SliderControlProps = ComponentProps<typeof SliderControl>

export const SliderTrack = withContext(Slider.Track, "track")
export type SliderTrackProps = ComponentProps<typeof SliderTrack>

export const SliderRange = withContext(Slider.Range, "range")
export type SliderRangeProps = ComponentProps<typeof SliderRange>

const StyledSliderThumb = withContext(Slider.Thumb, "thumb")
export type SliderThumbProps = ComponentProps<typeof StyledSliderThumb>

const subscribeFocusVisible = (onChange: () => void) => trackFocusVisible({ onChange })

const useFocusVisible = () => useSyncExternalStore(subscribeFocusVisible, isFocusVisible, () => false)

function isUnderText(thumb: HTMLElement | null) {
  const root = thumb?.closest("[data-slider-root]")
  if (!thumb || !root) return false
  const thumbRect = thumb.getBoundingClientRect()
  return Array.from(root.querySelectorAll("[data-slider-label], [data-slider-value-text]")).some((text) => {
    const rect = text.getBoundingClientRect()
    return (
      thumbRect.left < rect.right &&
      thumbRect.right > rect.left &&
      thumbRect.top < rect.bottom &&
      thumbRect.bottom > rect.top
    )
  })
}

export function SliderThumb({ ref, ...props }: SliderThumbProps) {
  const focusVisible = useFocusVisible()
  const slider = useSliderContext()!.api
  const thumbRef = useRef<HTMLDivElement | null>(null)
  const [underText, setUnderText] = useState(false)

  useLayoutEffect(() => {
    setUnderText(isUnderText(thumbRef.current))
  }, [slider.value])

  const setRef = (node: HTMLDivElement | null) => {
    thumbRef.current = node
    if (typeof ref === "function") ref(node)
    else if (ref) ref.current = node
  }

  return (
    <StyledSliderThumb
      ref={setRef}
      data-focus-visible={focusVisible ? "" : undefined}
      data-under-text={underText ? "" : undefined}
      {...props}
    />
  )
}

export const SliderHiddenInput = Slider.HiddenInput
export type SliderHiddenInputProps = ComponentProps<typeof SliderHiddenInput>

export const SliderMarkerGroup = withContext(Slider.MarkerGroup, "markerGroup")
export type SliderMarkerGroupProps = ComponentProps<typeof SliderMarkerGroup>

export const SliderMarker = withContext(Slider.Marker, "marker")
export type SliderMarkerProps = ComponentProps<typeof SliderMarker>

export const SliderMarkerIndicator = withContext("div", "markerIndicator")
export type SliderMarkerIndicatorProps = ComponentProps<typeof SliderMarkerIndicator>

export const SliderMarkerLabel = withContext("span", "markerLabel")
export type SliderMarkerLabelProps = ComponentProps<typeof SliderMarkerLabel>

function DraggingValue({ children, ...props }: ComponentProps<typeof Slider.DraggingIndicator>) {
  const { value } = Slider.useThumbContext()
  return <Slider.DraggingIndicator {...props}>{children ?? value}</Slider.DraggingIndicator>
}

export const SliderDraggingIndicator = withContext(DraggingValue, "draggingIndicator")
export type SliderDraggingIndicatorProps = ComponentProps<typeof SliderDraggingIndicator>

export const SliderContext = Slider.Context
export type SliderContextProps = ComponentProps<typeof SliderContext>

export type SliderThumbsProps = Omit<SliderThumbProps, "index">

export function SliderThumbs(props: SliderThumbsProps) {
  const slider = useSliderContext()!.api
  return slider.value.map((_, index) => (
    <SliderThumb key={index} index={index} {...props}>
      <SliderHiddenInput />
    </SliderThumb>
  ))
}

export type SliderMarksProps = SliderMarkerGroupProps & {
  /**
   * The values to mark on the track, as numbers or as objects with a `value` and a `label` to show next to the mark.
   */
  marks?: Array<number | { value: number; label: ReactNode }> | undefined
}

export function SliderMarks({ marks, ...props }: SliderMarksProps) {
  if (!marks?.length) return null
  return (
    <SliderMarkerGroup {...props}>
      {marks.map((mark) => {
        const value = typeof mark === "number" ? mark : mark.value
        const label = typeof mark === "number" ? undefined : mark.label
        return (
          <SliderMarker key={value} value={value}>
            <SliderMarkerIndicator />
            {label != null && <SliderMarkerLabel>{label}</SliderMarkerLabel>}
          </SliderMarker>
        )
      })}
    </SliderMarkerGroup>
  )
}

export const useSlider = Slider.useMachine
export const useSliderContext = Slider.useContext
export type UseSliderProps = NonNullable<Parameters<typeof useSlider>[0]>
export type UseSliderReturn = ReturnType<typeof useSlider>
