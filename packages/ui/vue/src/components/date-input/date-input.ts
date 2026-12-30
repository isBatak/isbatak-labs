import { createParts, definePrimitive, environment, field, locale, type PartComponent } from "@isbatak/ark-kit/vue"
import type { NormalizeProps, PropTypes } from "@zag-js/types"
import * as machine from "@zag-js/date-input"
import { type Component, defineComponent, h } from "vue"
import type { ComponentProps } from "vue-component-type-helpers"
import { createSlotRecipeContext } from "@isbatak/vue-ui/jsx"
import { dateInput } from "@isbatak/panda-ds/recipes"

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

const DateInput = createParts(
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

const { withProvider, withContext, PropsProvider } = createSlotRecipeContext(dateInput)

export const DateInputPropsProvider = PropsProvider

export const DateInputRoot = withProvider(DateInput.Root, "root")
export type DateInputRootProps = ComponentProps<typeof DateInputRoot>

export const DateInputRootProvider = withProvider(DateInput.RootProvider, "root")
export type DateInputRootProviderProps = ComponentProps<typeof DateInputRootProvider>

export const DateInputLabel = withContext(DateInput.Label, "label")
export type DateInputLabelProps = ComponentProps<typeof DateInputLabel>

export const DateInputControl = withContext(DateInput.Control, "control")
export type DateInputControlProps = ComponentProps<typeof DateInputControl>

export const DateInputSegmentGroup = withContext(DateInput.SegmentGroup, "segmentGroup")
export type DateInputSegmentGroupProps = ComponentProps<typeof DateInputSegmentGroup>

const SegmentText = defineComponent({
  name: "DateInputSegmentText",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    return () =>
      h(
        DateInput.Segment as Component,
        attrs,
        () => slots.default?.() ?? (attrs.segment as machine.DateSegment | undefined)?.text,
      )
  },
}) as unknown as typeof DateInput.Segment

export const DateInputSegment = withContext(SegmentText, "segment")
export type DateInputSegmentProps = ComponentProps<typeof DateInputSegment>

export type DateInputSegmentsProps = Omit<DateInputSegmentProps, "segment">

export const DateInputSegments = defineComponent({
  name: "DateInputSegments",
  inheritAttrs: false,
  setup(_, { attrs }) {
    return () =>
      h(DateInputSegmentContext as Component, null, {
        default: (segment: unknown) => h(DateInputSegment as Component, { segment, ...attrs }),
      })
  },
}) as unknown as Component<DateInputSegmentsProps>

export const DateInputHiddenInput = DateInput.HiddenInput
export type DateInputHiddenInputProps = ComponentProps<typeof DateInputHiddenInput>

export const DateInputContext = DateInput.Context
export type DateInputContextProps = ComponentProps<typeof DateInputContext>

export type DateInputSegmentContextProps = ComponentProps<typeof DateInputSegmentContext>

/** Renders its slot for every segment of the group around it. */
export const DateInputSegmentContext = defineComponent({
  name: "DateInputSegmentContext",
  setup(_, { slots }) {
    const group = DateInput.useSegmentGroupContext()
    const { api } = DateInput.useContext()!
    return () => api.value.getSegments({ index: group.value.index }).map((segment) => slots.default?.(segment))
  },
}) as unknown as PartComponent<{}, { default?: (segment: machine.DateSegment) => any }>

export const useDateInput = DateInput.useMachine
export const useDateInputContext = DateInput.useContext
export type UseDateInputProps = NonNullable<Parameters<typeof useDateInput>[0]>
export type UseDateInputReturn = ReturnType<typeof useDateInput>
