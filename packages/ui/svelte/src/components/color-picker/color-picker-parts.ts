import { createParts, definePrimitive, environment, field, locale, presence } from "@isbatak/ark-kit/svelte"
import * as machine from "@zag-js/color-picker"
import type { NormalizeProps, PropTypes } from "@zag-js/types"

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
    formatSelect: "select",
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
