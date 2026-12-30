import {
  ark,
  createParts,
  definePrimitive,
  environment,
  field,
  locale,
  type PartComponent,
  type PolymorphicSlots,
  presence,
} from "@isbatak/ark-kit/vue"
import type { DateSegment } from "@zag-js/date-input"
import * as popover from "@zag-js/popover"
import { type Component, computed, defineComponent, h } from "vue"
import type { ComponentProps } from "vue-component-type-helpers"
import { createSlotRecipeContext } from "@isbatak/vue-ui/jsx"
import { timeInput } from "@isbatak/panda-ds/recipes"

import { createListCollection } from "../collection"
import { Icon } from "../icon"
import {
  ScrollPickerControl,
  ScrollPickerIndicator,
  ScrollPickerRoot,
  type ScrollPickerRootProps,
  ScrollPickerViewport,
} from "../scroll-picker/scroll-picker"
import { moveColumnFocus, type TimeColumnOptions, timeInputMachine, type TimeUnit } from "./time-input-machine"

const TimeField = createParts(
  definePrimitive(timeInputMachine),
  {
    root: "div",
    label: { tag: "label", props: ["index"] },
    control: "div",
    segmentGroup: { tag: "div", props: ["index"], scope: true },
    segment: { tag: "span", props: ["segment", "index"], from: "segmentGroup" },
    hiddenInput: { tag: "input", props: ["index", "name"] },
  },
  [locale, environment, field()],
)

const TimePopover = createParts(
  { ...popover, name: "time-input-popover" },
  { trigger: { tag: "button", props: ["value"] }, positioner: "div", content: "div" },
  [locale, environment, presence({ parts: "content", gate: ["positioner"], controls: ["trigger"] })],
)

const { withProvider, withContext } = createSlotRecipeContext(timeInput)

export interface TimeInputDropdownProps {
  /** Whether the dropdown is open. */
  open?: boolean | undefined
  /** Whether the dropdown is open at first. */
  defaultOpen?: boolean | undefined
  /** Called when the dropdown opens or closes. */
  onOpenChange?: ((details: popover.OpenChangeDetails) => void) | undefined
  /** Where the dropdown opens. */
  positioning?: popover.PositioningOptions | undefined
  /** Updates `v-model:open`. */
  "onUpdate:open"?: ((open: boolean) => void) | undefined
}

const TimeInputRootBase = defineComponent({
  name: "TimeInputRootBase",
  inheritAttrs: false,
  props: {
    open: { type: Boolean, default: undefined },
    defaultOpen: { type: Boolean, default: undefined },
    positioning: { type: Object, default: undefined },
    onOpenChange: { type: null, default: undefined },
    "onUpdate:open": { type: null, default: undefined },
  },
  setup(props, { attrs, slots }) {
    const positioning = computed(() => ({ placement: "bottom-start", ...props.positioning }))
    return () =>
      h(
        TimePopover.Root as Component,
        {
          lazyMount: true,
          unmountOnExit: true,
          open: props.open,
          defaultOpen: props.defaultOpen,
          positioning: positioning.value,
          onOpenChange: props.onOpenChange,
          "onUpdate:open": props["onUpdate:open"],
        },
        () => h(TimeField.Root as Component, attrs, slots),
      )
  },
}) as unknown as PartComponent<ComponentProps<typeof TimeField.Root> & TimeInputDropdownProps, PolymorphicSlots>

export const TimeInputRoot = withProvider(TimeInputRootBase, "root")
export type TimeInputRootProps = ComponentProps<typeof TimeInputRoot>

export const TimeInputLabel = withContext(TimeField.Label, "label")
export type TimeInputLabelProps = ComponentProps<typeof TimeInputLabel>

const TimeInputControlBase = defineComponent({
  name: "TimeInputControlBase",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const { api } = TimePopover.useContext()!
    return () => h(TimeField.Control as Component, { ...api.value.getAnchorProps(), ...attrs }, slots)
  },
}) as unknown as typeof TimeField.Control

export const TimeInputControl = withContext(TimeInputControlBase, "control")
export type TimeInputControlProps = ComponentProps<typeof TimeInputControl>

export const TimeInputSegmentGroup = withContext(TimeField.SegmentGroup, "segmentGroup")
export type TimeInputSegmentGroupProps = ComponentProps<typeof TimeInputSegmentGroup>

const SegmentText = defineComponent({
  name: "TimeInputSegmentText",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    return () =>
      h(
        TimeField.Segment as Component,
        attrs,
        () => slots.default?.() ?? (attrs.segment as DateSegment | undefined)?.text,
      )
  },
}) as unknown as typeof TimeField.Segment

export const TimeInputSegment = withContext(SegmentText, "segment")
export type TimeInputSegmentProps = ComponentProps<typeof TimeInputSegment>

/** Renders its slot for every segment of the time. */
export const TimeInputSegmentContext = defineComponent({
  name: "TimeInputSegmentContext",
  setup(_, { slots }) {
    const { api } = TimeField.useContext()!
    return () => api.value.getSegments().map((segment) => slots.default?.(segment))
  },
}) as unknown as PartComponent<{}, { default?: (segment: DateSegment) => any }>
export type TimeInputSegmentContextProps = ComponentProps<typeof TimeInputSegmentContext>

export type TimeInputSegmentsProps = Omit<TimeInputSegmentProps, "segment">

export const TimeInputSegments = defineComponent({
  name: "TimeInputSegments",
  inheritAttrs: false,
  setup(_, { attrs }) {
    return () =>
      h(TimeInputSegmentContext as Component, null, {
        default: (segment: unknown) => h(TimeInputSegment as Component, { segment, ...attrs }),
      })
  },
}) as unknown as Component<TimeInputSegmentsProps>

export const TimeInputIndicatorGroup = withContext(ark.div, "indicatorGroup")
export type TimeInputIndicatorGroupProps = ComponentProps<typeof TimeInputIndicatorGroup>

const TimeInputTriggerBase = defineComponent({
  name: "TimeInputTriggerBase",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const { api } = TimeField.useContext()!
    return () => {
      const { disabled, readOnly } = api.value.getRootState()
      return h(
        TimePopover.Trigger as Component,
        {
          "data-time-input-trigger": "",
          "aria-label": "Choose time",
          disabled: disabled || readOnly || undefined,
          ...attrs,
        },
        () => slots.default?.() ?? h(Icon, { name: "clock" }),
      )
    }
  },
}) as unknown as typeof TimePopover.Trigger

export const TimeInputTrigger = withContext(TimeInputTriggerBase, "trigger")
export type TimeInputTriggerProps = ComponentProps<typeof TimeInputTrigger>

const TimeInputClearTriggerBase = defineComponent({
  name: "TimeInputClearTriggerBase",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const { api } = TimeField.useContext()!
    const clear = (event: MouseEvent) => {
      if (event.defaultPrevented) return
      api.value.clearValue()
      api.value.focus()
    }
    return () => {
      const { disabled, readOnly } = api.value.getRootState()
      return h(
        ark.button as Component,
        {
          type: "button",
          "data-time-input-clear-trigger": "",
          "aria-label": "Clear time",
          hidden: !api.value.value,
          disabled: disabled || readOnly,
          ...attrs,
          onClick: [attrs.onClick, clear].flat().filter(Boolean),
        },
        () => slots.default?.() ?? h(Icon, { name: "close" }),
      )
    }
  },
}) as unknown as typeof ark.button

export const TimeInputClearTrigger = withContext(TimeInputClearTriggerBase, "clearTrigger")
export type TimeInputClearTriggerProps = ComponentProps<typeof TimeInputClearTrigger>

export const TimeInputPositioner = withContext(TimePopover.Positioner, "positioner")
export type TimeInputPositionerProps = ComponentProps<typeof TimeInputPositioner>

const TimeInputContentBase = defineComponent({
  name: "TimeInputContentBase",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const { api } = TimeField.useContext()!
    return () =>
      h(
        TimePopover.Content as Component,
        { "aria-labelledby": api.value.getSegmentGroupProps()["aria-labelledby"], ...attrs },
        () => slots.default?.() ?? h(TimeInputColumns as Component),
      )
  },
}) as unknown as typeof TimePopover.Content

export const TimeInputContent = withContext(TimeInputContentBase, "content")
export type TimeInputContentProps = ComponentProps<typeof TimeInputContent>

const TimeInputColumnBase = defineComponent({
  name: "TimeInputColumnBase",
  inheritAttrs: false,
  props: { unit: { type: String, required: true }, step: { type: Number, default: undefined } },
  setup(props, { attrs, slots }) {
    const { api } = TimeField.useContext()!
    const column = computed(() => api.value.getColumn({ unit: props.unit as TimeUnit, step: props.step }))
    const collection = computed(() =>
      createListCollection({ items: column.value.items, isItemDisabled: (item) => item.disabled }),
    )
    return () => {
      const { disabled, readOnly } = api.value.getRootState()
      return h(
        ScrollPickerRoot as Component,
        {
          size: "sm",
          "aria-label": column.value.label,
          disabled,
          readOnly,
          ...attrs,
          collection: collection.value,
          value: column.value.value,
          onValueChange: ({ value, reason }: { value: string | null; reason?: string }) => {
            if (value != null && reason) column.value.setValue(value)
          },
        },
        () =>
          slots.default?.() ??
          h(ScrollPickerControl as Component, null, () => [
            h(ScrollPickerIndicator as Component),
            h(ScrollPickerViewport as Component),
          ]),
      )
    }
  },
}) as unknown as PartComponent<
  Omit<ScrollPickerRootProps, "collection" | "defaultValue" | "modelValue" | "onValueChange" | "value"> &
    TimeColumnOptions,
  PolymorphicSlots
>

export const TimeInputColumn = withContext(TimeInputColumnBase, "column")
export type TimeInputColumnProps = ComponentProps<typeof TimeInputColumn>

export interface TimeInputColumnStepProps {
  /** The gap between two minutes, such as `15` for quarter hours. */
  minuteStep?: number | undefined
  /** The gap between two seconds. */
  secondStep?: number | undefined
}

const TimeInputColumnsBase = defineComponent({
  name: "TimeInputColumnsBase",
  inheritAttrs: false,
  props: { minuteStep: { type: Number, default: undefined }, secondStep: { type: Number, default: undefined } },
  setup(props, { attrs, slots }) {
    const { api } = TimeField.useContext()!
    const popoverScope = TimePopover.useContext()!
    const onKeydown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return
      if (event.key === "Enter") {
        event.preventDefault()
        popoverScope.api.value.setOpen(false)
      } else moveColumnFocus(event, event.currentTarget as HTMLElement)
    }
    const stepOf = (unit: TimeUnit) =>
      unit === "minute" ? props.minuteStep : unit === "second" ? props.secondStep : undefined
    return () =>
      h(
        ark.div as Component,
        { ...attrs, onKeydown: [attrs.onKeydown, onKeydown].flat().filter(Boolean) },
        () =>
          slots.default?.() ??
          api.value.units.map((unit) => h(TimeInputColumn as Component, { key: unit, unit, step: stepOf(unit) })),
      )
  },
}) as unknown as PartComponent<ComponentProps<typeof ark.div> & TimeInputColumnStepProps, PolymorphicSlots>

/** Renders a column for each part of the time, in the order of the locale. */
export const TimeInputColumns = withContext(TimeInputColumnsBase, "columns")
export type TimeInputColumnsProps = ComponentProps<typeof TimeInputColumns>

export const TimeInputHiddenInput = TimeField.HiddenInput
export type TimeInputHiddenInputProps = ComponentProps<typeof TimeInputHiddenInput>

export const TimeInputContext = TimeField.Context
export type TimeInputContextProps = ComponentProps<typeof TimeInputContext>

export const useTimeInputContext = TimeField.useContext
