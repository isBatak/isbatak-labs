import * as wheelPicker from "@isbatak/zag-wheel-picker"
import { createMachine, type Service } from "@zag-js/core"
import type { NormalizeProps, PropTypes } from "@zag-js/types"

export interface WheelPickerProps extends Omit<wheelPicker.Props, "value"> {
  /** The selected value. Pass it to control the wheel picker. */
  value?: string | undefined
  /** The initial value when uncontrolled. Defaults to the first item. */
  defaultValue?: string | undefined
}

export interface WheelPickerSchema {
  props: WheelPickerProps
  defaultPropKey: never
  context: { value: string }
  refs: { controller: wheelPicker.Controller }
  state: "idle"
  action: "syncScroll"
  effect: "trackScroll"
  event: { type: string }
}

export type WheelPickerService = Service<WheelPickerSchema>

export const props: (keyof WheelPickerProps)[] = [...wheelPicker.props, "defaultValue"]

function propsOf({ prop, context }: Pick<WheelPickerService, "prop" | "context">): wheelPicker.Props {
  const own = Object.fromEntries(wheelPicker.props.map((key) => [key, prop(key)])) as unknown as wheelPicker.Props
  return {
    ...own,
    value: context.get("value"),
    onValueChange: (details) => context.set("value", details.value),
  }
}

export const machine = createMachine<WheelPickerSchema>({
  initialState: () => "idle",

  context({ bindable, prop }) {
    return {
      value: bindable(() => ({
        defaultValue: prop("defaultValue") ?? prop("items")[0]?.value ?? "",
        value: prop("value"),
        onChange(value) {
          const item = prop("items").find((item) => item.value === value)
          if (item) prop("onValueChange")?.({ value, item })
        },
      })),
    }
  },

  refs() {
    return { controller: wheelPicker.createWheelPicker() }
  },

  entry: ["syncScroll"],
  effects: ["trackScroll"],

  watch({ track, prop, context, action }) {
    track(
      [() => context.get("value"), () => prop("items").length, () => prop("loop"), () => prop("itemHeight")],
      () => {
        action(["syncScroll"])
      },
    )
  },

  states: { idle: {} },

  implementations: {
    actions: {
      syncScroll: (params) => params.refs.get("controller").sync(propsOf(params)),
    },
    effects: {
      trackScroll: (params) => params.refs.get("controller").mount(() => propsOf(params)),
    },
  },
})

export function connect<T extends PropTypes>(
  service: WheelPickerService,
  normalize: NormalizeProps<T>,
): wheelPicker.Api<T> {
  return service.refs.get("controller").connect(propsOf(service), normalize)
}
