import { ark, createParts, definePrimitive, environment, field, locale, presence } from "@isbatak/ark-kit/solid"
import type { DateSegment } from "@zag-js/date-input"
import * as popover from "@zag-js/popover"
import { mergeProps } from "@zag-js/solid"
import type { ComponentProps, JSX } from "@solidjs/web"
import { type Accessor, For, omit } from "solid-js"
import { createSlotRecipeContext } from "@isbatak/solid-ui/jsx"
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
import {
  moveColumnFocus,
  type TimeColumnItem,
  type TimeColumnOptions,
  timeInputMachine,
  type TimeUnit,
} from "./time-input-machine"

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
}

type TimeInputRootBaseProps = ComponentProps<typeof TimeField.Root> & TimeInputDropdownProps

function TimeInputRootBase(props: TimeInputRootBaseProps) {
  const rest = omit(props, "open", "defaultOpen", "onOpenChange", "positioning")
  return (
    <TimePopover.Root
      lazyMount
      unmountOnExit
      open={props.open}
      defaultOpen={props.defaultOpen}
      onOpenChange={(details) => props.onOpenChange?.(details)}
      positioning={{ placement: "bottom-start", ...props.positioning }}
    >
      <TimeField.Root {...rest} />
    </TimePopover.Root>
  )
}

export const TimeInputRoot = withProvider(TimeInputRootBase, "root")
export type TimeInputRootProps = ComponentProps<typeof TimeInputRoot>

export const TimeInputLabel = withContext(TimeField.Label, "label")
export type TimeInputLabelProps = ComponentProps<typeof TimeInputLabel>

function TimeInputControlBase(props: ComponentProps<typeof TimeField.Control>) {
  const { api } = TimePopover.useContext()!
  return <TimeField.Control {...api().getAnchorProps()} {...props} />
}

export const TimeInputControl = withContext(TimeInputControlBase, "control")
export type TimeInputControlProps = ComponentProps<typeof TimeInputControl>

export const TimeInputSegmentGroup = withContext(TimeField.SegmentGroup, "segmentGroup")
export type TimeInputSegmentGroupProps = ComponentProps<typeof TimeInputSegmentGroup>

function SegmentText(props: ComponentProps<typeof TimeField.Segment>) {
  return <TimeField.Segment {...props}>{props.children ?? props.segment.text}</TimeField.Segment>
}

export const TimeInputSegment = withContext(SegmentText, "segment")
export type TimeInputSegmentProps = ComponentProps<typeof TimeInputSegment>

export interface TimeInputSegmentContextProps {
  children: (segment: Accessor<DateSegment>) => JSX.Element
}

/** Renders its children for every segment of the time. */
export function TimeInputSegmentContext(props: TimeInputSegmentContextProps) {
  const { api } = TimeField.useContext()!
  return (
    <For keyed={false} each={api().getSegments()}>
      {(segment) => props.children(segment)}
    </For>
  )
}

export type TimeInputSegmentsProps = Omit<TimeInputSegmentProps, "segment">

export function TimeInputSegments(props: TimeInputSegmentsProps) {
  return (
    <TimeInputSegmentContext>
      {(segment) => <TimeInputSegment segment={segment()} {...props} />}
    </TimeInputSegmentContext>
  )
}

export const TimeInputIndicatorGroup = withContext(ark.div, "indicatorGroup")
export type TimeInputIndicatorGroupProps = ComponentProps<typeof TimeInputIndicatorGroup>

function TimeInputTriggerBase(props: ComponentProps<typeof TimePopover.Trigger>) {
  const { api } = TimeField.useContext()!
  const rest = omit(props, "children")
  return (
    <TimePopover.Trigger
      data-time-input-trigger=""
      aria-label="Choose time"
      disabled={api().getRootState().disabled || api().getRootState().readOnly || undefined}
      {...rest}
    >
      {props.children ?? <Icon name="clock" />}
    </TimePopover.Trigger>
  )
}

export const TimeInputTrigger = withContext(TimeInputTriggerBase, "trigger")
export type TimeInputTriggerProps = ComponentProps<typeof TimeInputTrigger>

function TimeInputClearTriggerBase(props: ComponentProps<typeof ark.button>) {
  const { api } = TimeField.useContext()!
  const clear = (event: MouseEvent) => {
    if (event.defaultPrevented) return
    api().clearValue()
    api().focus()
  }
  const buttonProps = mergeProps(omit(props, "children"), { onClick: clear })
  return (
    <ark.button
      type="button"
      data-time-input-clear-trigger=""
      aria-label="Clear time"
      hidden={!api().value}
      disabled={api().getRootState().disabled || api().getRootState().readOnly}
      {...buttonProps}
    >
      {props.children ?? <Icon name="close" />}
    </ark.button>
  )
}

export const TimeInputClearTrigger = withContext(TimeInputClearTriggerBase, "clearTrigger")
export type TimeInputClearTriggerProps = ComponentProps<typeof TimeInputClearTrigger>

export const TimeInputPositioner = withContext(TimePopover.Positioner, "positioner")
export type TimeInputPositionerProps = ComponentProps<typeof TimeInputPositioner>

function TimeInputContentBase(props: ComponentProps<typeof TimePopover.Content>) {
  const { api } = TimeField.useContext()!
  const rest = omit(props, "children")
  return (
    <TimePopover.Content aria-labelledby={api().getSegmentGroupProps()["aria-labelledby"]} {...rest}>
      {props.children ?? <TimeInputColumns />}
    </TimePopover.Content>
  )
}

export const TimeInputContent = withContext(TimeInputContentBase, "content")
export type TimeInputContentProps = ComponentProps<typeof TimeInputContent>

type TimeInputColumnBaseProps = Omit<
  ScrollPickerRootProps<TimeColumnItem>,
  "collection" | "defaultValue" | "onValueChange" | "value"
> &
  TimeColumnOptions

function TimeInputColumnBase(props: TimeInputColumnBaseProps) {
  const { api } = TimeField.useContext()!
  const column = () => api().getColumn({ unit: props.unit, step: props.step })
  const rest = omit(props, "unit", "step", "children")
  return (
    <ScrollPickerRoot
      size="sm"
      aria-label={column().label}
      disabled={api().getRootState().disabled}
      readOnly={api().getRootState().readOnly}
      {...rest}
      collection={createListCollection({ items: column().items, isItemDisabled: (item) => item.disabled })}
      value={column().value}
      onValueChange={({ value, reason }) => {
        if (value != null && reason) column().setValue(value)
      }}
    >
      {props.children ?? (
        <ScrollPickerControl>
          <ScrollPickerIndicator />
          <ScrollPickerViewport />
        </ScrollPickerControl>
      )}
    </ScrollPickerRoot>
  )
}

export const TimeInputColumn = withContext(TimeInputColumnBase, "column")
export type TimeInputColumnProps = ComponentProps<typeof TimeInputColumn>

export interface TimeInputColumnStepProps {
  /** The gap between two minutes, such as `15` for quarter hours. */
  minuteStep?: number | undefined
  /** The gap between two seconds. */
  secondStep?: number | undefined
}

type TimeInputColumnsBaseProps = ComponentProps<typeof ark.div> & TimeInputColumnStepProps

function TimeInputColumnsBase(props: TimeInputColumnsBaseProps) {
  const { api } = TimeField.useContext()!
  const popoverScope = TimePopover.useContext()!
  const handleKeyDown = (event: KeyboardEvent & { currentTarget: HTMLElement }) => {
    if (event.defaultPrevented) return
    if (event.key === "Enter") {
      event.preventDefault()
      popoverScope.api().setOpen(false)
    } else moveColumnFocus(event, event.currentTarget)
  }
  const columnsProps = mergeProps(omit(props, "minuteStep", "secondStep", "children"), { onKeyDown: handleKeyDown })
  const stepOf = (unit: TimeUnit) =>
    unit === "minute" ? props.minuteStep : unit === "second" ? props.secondStep : undefined
  return (
    <ark.div {...columnsProps}>
      {props.children ?? <For each={api().units}>{(unit) => <TimeInputColumn unit={unit} step={stepOf(unit)} />}</For>}
    </ark.div>
  )
}

/** Renders a column for each part of the time, in the order of the locale. */
export const TimeInputColumns = withContext(TimeInputColumnsBase, "columns")
export type TimeInputColumnsProps = ComponentProps<typeof TimeInputColumns>

export const TimeInputHiddenInput = TimeField.HiddenInput
export type TimeInputHiddenInputProps = ComponentProps<typeof TimeInputHiddenInput>

export const TimeInputContext = TimeField.Context
export type TimeInputContextProps = ComponentProps<typeof TimeInputContext>

export const useTimeInputContext = TimeField.useContext
