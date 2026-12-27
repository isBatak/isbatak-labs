import { createParts, environment, field, locale } from "@isbatak/ark-kit/vue"
import * as machine from "@zag-js/angle-slider"
import { defineComponent, h, type Component } from "vue"
import type { ComponentProps } from "vue-component-type-helpers"
import { createSlotRecipeContext } from "@isbatak/vue-ui/jsx"
import { angleSlider } from "@isbatak/panda-ds/recipes"

const AngleSlider = createParts(
  machine,
  {
    root: "div",
    label: "label",
    control: "div",
    thumb: "div",
    markerGroup: "div",
    marker: { tag: "div", props: ["value"] },
    valueText: "div",
    hiddenInput: "input",
  },
  [locale, environment, field({ ids: (ids) => ({ label: ids.label, hiddenInput: ids.control }) })],
)

const { withProvider, withContext } = createSlotRecipeContext(angleSlider)

export const AngleSliderRoot = withProvider(AngleSlider.Root, "root")
export type AngleSliderRootProps = ComponentProps<typeof AngleSliderRoot>

export const AngleSliderRootProvider = withProvider(AngleSlider.RootProvider, "root")
export type AngleSliderRootProviderProps = ComponentProps<typeof AngleSliderRootProvider>

export const AngleSliderLabel = withContext(AngleSlider.Label, "label")
export type AngleSliderLabelProps = ComponentProps<typeof AngleSliderLabel>

export const AngleSliderControl = withContext(AngleSlider.Control, "control")
export type AngleSliderControlProps = ComponentProps<typeof AngleSliderControl>

export const AngleSliderThumb = withContext(AngleSlider.Thumb, "thumb")
export type AngleSliderThumbProps = ComponentProps<typeof AngleSliderThumb>

export const AngleSliderMarkerGroup = withContext(AngleSlider.MarkerGroup, "markerGroup")
export type AngleSliderMarkerGroupProps = ComponentProps<typeof AngleSliderMarkerGroup>

export const AngleSliderMarker = withContext(AngleSlider.Marker, "marker")
export type AngleSliderMarkerProps = ComponentProps<typeof AngleSliderMarker>

const StyledAngleSliderValueText = withContext(AngleSlider.ValueText, "valueText")
export type AngleSliderValueTextProps = ComponentProps<typeof StyledAngleSliderValueText>

export const AngleSliderValueText = defineComponent({
  name: "AngleSliderValueText",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const { api } = AngleSlider.useContext()!
    return () => h(StyledAngleSliderValueText as Component, attrs, slots.default ?? (() => `${api.value.value}°`))
  },
}) as unknown as typeof StyledAngleSliderValueText

export const AngleSliderHiddenInput = AngleSlider.HiddenInput
export type AngleSliderHiddenInputProps = ComponentProps<typeof AngleSliderHiddenInput>

export const AngleSliderContext = AngleSlider.Context
export type AngleSliderContextProps = ComponentProps<typeof AngleSliderContext>

export const useAngleSlider = AngleSlider.useMachine
export const useAngleSliderContext = AngleSlider.useContext
export type UseAngleSliderProps = NonNullable<Parameters<typeof useAngleSlider>[0]>
export type UseAngleSliderReturn = ReturnType<typeof useAngleSlider>
