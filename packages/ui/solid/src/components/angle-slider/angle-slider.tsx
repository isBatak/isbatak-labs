import { createParts, environment, field, locale } from "@isbatak/ark-kit/solid"
import * as machine from "@zag-js/angle-slider"
import type { ComponentProps } from "@solidjs/web"
import { omit, Show, children } from "solid-js"
import { createSlotRecipeContext } from "@isbatak/solid-ui/jsx"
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

export function AngleSliderValueText(props: AngleSliderValueTextProps) {
  const rest = omit(props, "children")
  const { api: angleSlider } = useAngleSliderContext()!
  const content = children(() => props.children)
  return (
    <StyledAngleSliderValueText {...rest}>
      <Show when={content()} fallback={`${angleSlider().value}°`}>
        {content()}
      </Show>
    </StyledAngleSliderValueText>
  )
}

export const AngleSliderHiddenInput = AngleSlider.HiddenInput
export type AngleSliderHiddenInputProps = ComponentProps<typeof AngleSliderHiddenInput>

export const AngleSliderContext = AngleSlider.Context
export type AngleSliderContextProps = ComponentProps<typeof AngleSlider.Context>

export const useAngleSlider = AngleSlider.useMachine
export const useAngleSliderContext = AngleSlider.useContext
export type UseAngleSliderProps = NonNullable<Parameters<typeof useAngleSlider>[0]>
export type UseAngleSliderReturn = ReturnType<typeof useAngleSlider>
