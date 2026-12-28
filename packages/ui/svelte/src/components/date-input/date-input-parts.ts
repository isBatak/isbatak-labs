import { createParts, definePrimitive, environment, field, locale } from "@isbatak/ark-kit/svelte"
import * as machine from "@zag-js/date-input"
import type { NormalizeProps, PropTypes } from "@zag-js/types"

function connect<T extends PropTypes>(service: machine.Service, normalize: NormalizeProps<T>) {
  const api = machine.connect(service, normalize)
  return {
    ...api,
    getSegmentGroupState: (props?: machine.SegmentGroupProps) => ({
      ...api.getSegmentGroupState(props),
      index: props?.index,
    }),
  }
}

export const DateInput = createParts(
  definePrimitive({ anatomy: machine.anatomy, machine: machine.machine, props: machine.props, connect }),
  {
    root: "div",
    label: { tag: "label", props: machine.labelProps },
    control: "div",
    segmentGroup: { tag: "div", props: machine.segmentGroupProps, scope: true },
    segment: { tag: "span", props: machine.segmentProps, from: "segmentGroup" },
    hiddenInput: { tag: "input", props: machine.hiddenInputProps },
  },
  [locale, environment, field()],
)
