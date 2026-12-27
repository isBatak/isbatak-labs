import {
  createParts,
  definePrimitive,
  environment,
  field,
  locale,
  presence,
  useLocaleContext,
} from "@isbatak/ark-kit/solid"
import * as machine from "@zag-js/color-picker"
import type { NormalizeProps, PropTypes } from "@zag-js/types"
import type { ComponentProps, JSX } from "@solidjs/web"
import { omit, Show } from "solid-js"

interface ViewProps {
  format: machine.ColorFormat
}

function connect<T extends PropTypes>(service: machine.Service, normalize: NormalizeProps<T>) {
  return {
    ...machine.connect(service, normalize),
    getChannelSliderState: ({ channel, orientation }: machine.ChannelSliderProps) => ({ channel, orientation }),
    getViewProps: ({ format }: ViewProps) =>
      normalize.element({ "data-color-picker-view": service.scope.id, "data-format": format }),
  }
}

const inArea = { from: "area", props: [] } as const
const inSlider = { from: "channelSlider", props: [] } as const

export const ColorPicker = createParts(
  definePrimitive({ ...machine, connect }),
  {
    root: "div",
    label: "label",
    control: "div",
    trigger: "button",
    positioner: "div",
    content: "div",
    view: { tag: "div", scope: true, props: ["format"] },
    area: { tag: "div", scope: true },
    areaBackground: { tag: "div", ...inArea },
    areaThumb: { tag: "div", ...inArea },
    channelSlider: {
      tag: "div",
      from: "view",
      fallback: {},
      scope: true,
      props: ["channel", "orientation"],
    },
    channelSliderLabel: { tag: "label", ...inSlider },
    channelSliderTrack: { tag: "div", ...inSlider },
    channelSliderThumb: { tag: "div", ...inSlider },
    channelSliderValueText: { tag: "span", ...inSlider },
    channelInput: { tag: "input", props: ["channel", "orientation"] },
    transparencyGrid: "div",
    swatchGroup: "div",
    swatchTrigger: "button",
    swatch: { tag: "div", scope: true },
    swatchIndicator: { tag: "div", from: "swatch", props: [] },
    valueText: "span",
    eyeDropperTrigger: "button",
    formatSelect: {
      tag: "select",
      children: () => (
        <>
          <option value="rgba">rgba</option>
          <option value="hsla">hsla</option>
          <option value="hsba">hsba</option>
        </>
      ),
    },
    formatTrigger: "button",
    hiddenInput: "input",
  },
  [
    locale,
    environment,
    field({ ids: (ids) => ({ label: ids.label, hiddenInput: ids.control }) }),
    presence({ parts: "content", gate: ["positioner"], controls: ["trigger"] }),
  ],
)

export const parseColor = machine.parse

export const useColorPicker = ColorPicker.useMachine
export const useColorPickerContext = ColorPicker.useContext
export type UseColorPickerProps = NonNullable<Parameters<typeof useColorPicker>[0]>
export type UseColorPickerReturn = ReturnType<typeof useColorPicker>

/** Shows only while the picker's format is its own. */
export function ColorPickerViewBase(props: ComponentProps<typeof ColorPicker.View>) {
  const { api } = ColorPicker.useContext()!
  return (
    <Show when={api().format === props.format}>
      <ColorPicker.View {...props} />
    </Show>
  )
}

type ChannelSliderBaseProps = ComponentProps<typeof ColorPicker.ChannelSliderValueText>

export function ColorPickerChannelSliderValueTextBase(props: ChannelSliderBaseProps) {
  const { api } = ColorPicker.useContext()!
  const context = useLocaleContext()
  const slider = ColorPicker.useChannelSliderContext()
  const rest = omit(props, "children")
  return (
    <ColorPicker.ChannelSliderValueText {...rest}>
      {props.children || api().getChannelValueText(slider().channel, context().locale)}
    </ColorPicker.ChannelSliderValueText>
  )
}

export function ColorPickerValueSwatchBase(props: Omit<ComponentProps<typeof ColorPicker.Swatch>, "value">) {
  const { api } = ColorPicker.useContext()!
  return <ColorPicker.Swatch {...props} value={api().valueAsString} />
}

interface ColorPickerValueTextBaseProps extends ComponentProps<typeof ColorPicker.ValueText> {
  /** The format to show the color in. Defaults to the picker's. */
  format?: Parameters<machine.Color["toString"]>[0] | undefined
  /** Shown in place of the value. */
  children?: JSX.Element
}

export function ColorPickerValueTextBase(props: ColorPickerValueTextBaseProps) {
  const { api } = ColorPicker.useContext()!
  const rest = omit(props, "children", "format")
  return (
    <ColorPicker.ValueText {...rest}>
      {props.children || (props.format ? api().value.toString(props.format) : api().valueAsString)}
    </ColorPicker.ValueText>
  )
}
