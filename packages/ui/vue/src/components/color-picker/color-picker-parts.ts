import {
  createParts,
  definePrimitive,
  environment,
  field,
  locale,
  type PartComponent,
  type PolymorphicSlots,
  presence,
  useLocaleContext,
} from "@isbatak/ark-kit/vue"
import * as machine from "@zag-js/color-picker"
import type { NormalizeProps, PropTypes } from "@zag-js/types"
import { type Component, defineComponent, h, type PropType } from "vue"
import type { ComponentProps } from "vue-component-type-helpers"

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
      children: () => [
        h("option", { value: "rgba" }, "rgba"),
        h("option", { value: "hsla" }, "hsla"),
        h("option", { value: "hsba" }, "hsba"),
      ],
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
export const ColorPickerViewBase = defineComponent({
  name: "ColorPickerViewBase",
  inheritAttrs: false,
  props: { format: { type: String as PropType<machine.ColorFormat>, required: true } },
  setup(props, { attrs, slots }) {
    const { api } = ColorPicker.useContext()!
    return () =>
      api.value.format === props.format
        ? h(ColorPicker.View as Component, { ...attrs, format: props.format }, slots)
        : null
  },
}) as unknown as typeof ColorPicker.View

export const ColorPickerChannelSliderValueTextBase = defineComponent({
  name: "ColorPickerChannelSliderValueTextBase",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const { api } = ColorPicker.useContext()!
    const context = useLocaleContext()
    const slider = ColorPicker.useChannelSliderContext()
    return () =>
      h(
        ColorPicker.ChannelSliderValueText as Component,
        attrs,
        () => slots.default?.() ?? api.value.getChannelValueText(slider.value.channel, context.value.locale),
      )
  },
}) as unknown as typeof ColorPicker.ChannelSliderValueText

export const ColorPickerValueSwatchBase = defineComponent({
  name: "ColorPickerValueSwatchBase",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const { api } = ColorPicker.useContext()!
    return () => h(ColorPicker.Swatch as Component, { ...attrs, value: api.value.valueAsString }, slots)
  },
}) as unknown as PartComponent<Omit<ComponentProps<typeof ColorPicker.Swatch>, "value">, PolymorphicSlots>

type StringFormat = Parameters<machine.Color["toString"]>[0]

interface ColorPickerValueTextBaseProps {
  /** The format to show the color in. Defaults to the picker's. */
  format?: StringFormat | undefined
}

export const ColorPickerValueTextBase = defineComponent({
  name: "ColorPickerValueTextBase",
  inheritAttrs: false,
  props: { format: { type: String as PropType<StringFormat>, default: undefined } },
  setup(props, { attrs, slots }) {
    const { api } = ColorPicker.useContext()!
    const text = () => (props.format ? api.value.value.toString(props.format) : api.value.valueAsString)
    return () => h(ColorPicker.ValueText as Component, attrs, () => slots.default?.() ?? text())
  },
}) as unknown as PartComponent<
  ComponentProps<typeof ColorPicker.ValueText> & ColorPickerValueTextBaseProps,
  PolymorphicSlots
>
