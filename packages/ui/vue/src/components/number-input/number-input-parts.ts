import { createParts, environment, field, locale } from "@isbatak/ark-kit/vue"
import * as machine from "@zag-js/number-input"
import { type Component, defineComponent, h } from "vue"

export const NumberInput = createParts(
  machine,
  {
    root: "div",
    label: "label",
    control: "div",
    input: "input",
    valueText: "span",
    incrementTrigger: "button",
    decrementTrigger: "button",
    scrubber: "div",
    scrubberCursor: "div",
    hiddenInput: "input",
  },
  [locale, environment, field({ ids: (ids) => ({ label: ids.label, input: ids.control }) })],
)

export const NumberInputValue = defineComponent({
  name: "NumberInputValue",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const { api } = NumberInput.useContext()!
    return () => h(NumberInput.ValueText as Component, attrs, () => slots.default?.() ?? api.value.formattedValue)
  },
}) as unknown as typeof NumberInput.ValueText

export const NumberInputScrubArea = defineComponent({
  name: "NumberInputScrubArea",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    return () =>
      h(NumberInput.Scrubber as Component, attrs, () => [
        slots.default?.(),
        h(NumberInput.ScrubberCursor as Component, null, () =>
          h(
            "svg",
            {
              width: 16,
              height: 16,
              viewBox: "0 0 16 16",
              fill: "currentColor",
              stroke: "white",
              "aria-hidden": "true",
            },
            h("path", { d: "M0.5 8 4 4.5v2.5h8V4.5L15.5 8 12 11.5V9H4v2.5Z" }),
          ),
        ),
      ])
  },
}) as unknown as typeof NumberInput.Scrubber
