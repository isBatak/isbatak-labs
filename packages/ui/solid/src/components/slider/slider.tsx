import { isFocusVisible, trackFocusVisible } from "@zag-js/dom-query/focus-visible"
import { createParts, environment, field, locale } from "@isbatak/ark-kit/solid"
import * as machine from "@zag-js/slider"
import type { ComponentProps, JSX } from "@solidjs/web"
import { createEffect, createSignal, For, omit, onSettled, Show, untrack } from "solid-js"
import { createSlotRecipeContext } from "@isbatak/solid-ui/jsx"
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

function SliderValue(props: ComponentProps<typeof Slider.ValueText>) {
  const { api } = Slider.useContext()!
  return <Slider.ValueText {...props}>{props.children ?? api().value.join(", ")}</Slider.ValueText>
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

function useFocusVisible() {
  const [visible, setVisible] = createSignal(false)
  onSettled(() => {
    setVisible(isFocusVisible())
    return trackFocusVisible({ onChange: () => setVisible(isFocusVisible()) })
  })
  return visible
}

function isUnderText(thumb: HTMLElement | undefined) {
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

export function SliderThumb(props: SliderThumbProps) {
  const rest = omit(props, "ref")
  const focusVisible = useFocusVisible()
  const { api: slider } = useSliderContext()!
  const [underText, setUnderText] = createSignal(false)
  let thumbEl: HTMLDivElement | undefined

  createEffect(
    () => slider().value,
    () => void setUnderText(isUnderText(thumbEl)),
  )

  const setRef = (el: HTMLDivElement) => {
    thumbEl = el
  }

  return (
    <StyledSliderThumb
      ref={[setRef, untrack(() => props.ref)]}
      data-focus-visible={focusVisible() ? "" : undefined}
      data-under-text={underText() ? "" : undefined}
      {...rest}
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

function DraggingValue(props: ComponentProps<typeof Slider.DraggingIndicator>) {
  const thumb = Slider.useThumbContext()
  return <Slider.DraggingIndicator {...props}>{props.children ?? thumb().value}</Slider.DraggingIndicator>
}

export const SliderDraggingIndicator = withContext(DraggingValue, "draggingIndicator")
export type SliderDraggingIndicatorProps = ComponentProps<typeof SliderDraggingIndicator>

export const SliderContext = Slider.Context
export type SliderContextProps = ComponentProps<typeof Slider.Context>

export type SliderThumbsProps = Omit<SliderThumbProps, "index">

export function SliderThumbs(props: SliderThumbsProps) {
  const { api: slider } = useSliderContext()!
  return (
    <For keyed={false} each={slider().value}>
      {(_, index) => (
        <SliderThumb index={index} {...props}>
          <SliderHiddenInput />
        </SliderThumb>
      )}
    </For>
  )
}

export type SliderMarksProps = SliderMarkerGroupProps & {
  marks?: Array<number | { value: number; label: JSX.Element }> | undefined
}

export function SliderMarks(props: SliderMarksProps) {
  const rest = omit(props, "marks")
  return (
    <Show when={props.marks?.length}>
      <SliderMarkerGroup {...rest}>
        <For each={props.marks}>
          {(mark) => (
            <SliderMarker value={typeof mark === "number" ? mark : mark.value}>
              <SliderMarkerIndicator />
              <Show when={typeof mark !== "number" && mark.label != null}>
                <SliderMarkerLabel>{typeof mark === "number" ? undefined : mark.label}</SliderMarkerLabel>
              </Show>
            </SliderMarker>
          )}
        </For>
      </SliderMarkerGroup>
    </Show>
  )
}

export const useSlider = Slider.useMachine
export const useSliderContext = Slider.useContext
export type UseSliderProps = NonNullable<Parameters<typeof useSlider>[0]>
export type UseSliderReturn = ReturnType<typeof useSlider>
