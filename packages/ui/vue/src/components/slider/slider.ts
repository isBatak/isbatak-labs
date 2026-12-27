import { createParts, environment, field, locale } from "@isbatak/ark-kit/vue"
import { isFocusVisible, trackFocusVisible } from "@zag-js/dom-query/focus-visible"
import * as machine from "@zag-js/slider"
import {
  type Component,
  type PropType,
  type VNodeChild,
  defineComponent,
  h,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from "vue"
import type { ComponentProps } from "vue-component-type-helpers"
import { createSlotRecipeContext } from "@isbatak/vue-ui/jsx"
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

const SliderValue = defineComponent({
  name: "SliderValue",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const { api } = Slider.useContext()!
    return () => h(Slider.ValueText as Component, attrs, () => slots.default?.() ?? api.value.value.join(", "))
  },
}) as unknown as typeof Slider.ValueText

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
  const visible = ref(false)
  let stop: (() => void) | undefined
  onMounted(() => {
    const update = () => {
      visible.value = isFocusVisible()
    }
    update()
    stop = trackFocusVisible({ onChange: update })
  })
  onBeforeUnmount(() => stop?.())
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

export const SliderThumb = defineComponent({
  name: "SliderThumb",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const focusVisible = useFocusVisible()
    const { api } = Slider.useContext()!
    const thumb = ref<{ $el?: HTMLElement } | null>(null)
    const underText = ref(false)
    const update = () => {
      underText.value = isUnderText(thumb.value?.$el)
    }

    onMounted(update)
    watch(() => api.value.value, update, { flush: "post" })

    return () =>
      h(
        StyledSliderThumb as Component,
        {
          ref: thumb,
          "data-focus-visible": focusVisible.value ? "" : undefined,
          "data-under-text": underText.value ? "" : undefined,
          ...attrs,
        },
        slots,
      )
  },
}) as unknown as Component<SliderThumbProps>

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

const DraggingValue = defineComponent({
  name: "SliderDraggingValue",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const thumb = Slider.useThumbContext()
    return () => h(Slider.DraggingIndicator as Component, attrs, () => slots.default?.() ?? thumb.value.value)
  },
}) as unknown as typeof Slider.DraggingIndicator

export const SliderDraggingIndicator = withContext(DraggingValue, "draggingIndicator")
export type SliderDraggingIndicatorProps = ComponentProps<typeof SliderDraggingIndicator>

export const SliderContext = Slider.Context
export type SliderContextProps = ComponentProps<typeof SliderContext>

export type SliderThumbsProps = Omit<SliderThumbProps, "index">

export const SliderThumbs = defineComponent({
  name: "SliderThumbs",
  inheritAttrs: false,
  setup(_, { attrs }) {
    const { api } = Slider.useContext()!
    return () =>
      api.value.value.map((_, index) =>
        h(SliderThumb as Component, { key: index, index, ...attrs }, () => h(SliderHiddenInput as Component)),
      )
  },
}) as unknown as Component<SliderThumbsProps>

export type SliderMark = number | { value: number; label: VNodeChild }

export type SliderMarksProps = SliderMarkerGroupProps & {
  marks?: SliderMark[] | undefined
}

export const SliderMarks = defineComponent({
  name: "SliderMarks",
  inheritAttrs: false,
  props: {
    marks: { type: Array as PropType<SliderMark[]>, default: undefined },
  },
  setup(props, { attrs }) {
    return () => {
      if (!props.marks?.length) return null
      return h(SliderMarkerGroup as Component, attrs, () =>
        props.marks?.map((mark) => {
          const value = typeof mark === "number" ? mark : mark.value
          const label = typeof mark === "number" ? undefined : mark.label
          return h(SliderMarker as Component, { key: value, value }, () => [
            h(SliderMarkerIndicator as Component),
            label != null ? h(SliderMarkerLabel as Component, null, () => label) : null,
          ])
        }),
      )
    }
  },
}) as unknown as Component<SliderMarksProps>

export const useSlider = Slider.useMachine
export const useSliderContext = Slider.useContext
export type UseSliderProps = NonNullable<Parameters<typeof useSlider>[0]>
export type UseSliderReturn = ReturnType<typeof useSlider>
