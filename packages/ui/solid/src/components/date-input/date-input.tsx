import { type Accessor, For } from "solid-js"
import type { NormalizeProps, PropTypes } from "@zag-js/types"
import { createParts, definePrimitive, environment, field, locale } from "@isbatak/ark-kit/solid"
import * as machine from "@zag-js/date-input"
import type { ComponentProps, JSX } from "@solidjs/web"
import { createSlotRecipeContext } from "@isbatak/solid-ui/jsx"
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

function SegmentText(props: ComponentProps<typeof DateInput.Segment>) {
  return <DateInput.Segment {...props}>{props.children ?? props.segment.text}</DateInput.Segment>
}

export const DateInputSegment = withContext(SegmentText, "segment")
export type DateInputSegmentProps = ComponentProps<typeof DateInputSegment>

export type DateInputSegmentsProps = Omit<DateInputSegmentProps, "segment">

export function DateInputSegments(props: DateInputSegmentsProps) {
  return (
    <DateInputSegmentContext>
      {(segment) => <DateInputSegment segment={segment()} {...props} />}
    </DateInputSegmentContext>
  )
}

export const DateInputHiddenInput = DateInput.HiddenInput
export type DateInputHiddenInputProps = ComponentProps<typeof DateInputHiddenInput>

export const DateInputContext = DateInput.Context
export type DateInputContextProps = ComponentProps<typeof DateInputContext>

export interface DateInputSegmentContextProps {
  children: (segment: Accessor<machine.DateSegment>) => JSX.Element
}

/** Renders its children for every segment of the group around it. */
export function DateInputSegmentContext(props: DateInputSegmentContextProps) {
  const group = DateInput.useSegmentGroupContext()
  const { api } = DateInput.useContext()!
  return (
    <For keyed={false} each={api().getSegments({ index: group().index })}>
      {(segment) => props.children(segment)}
    </For>
  )
}

export const useDateInput = DateInput.useMachine
export const useDateInputContext = DateInput.useContext
export type UseDateInputProps = NonNullable<Parameters<typeof useDateInput>[0]>
export type UseDateInputReturn = ReturnType<typeof useDateInput>
