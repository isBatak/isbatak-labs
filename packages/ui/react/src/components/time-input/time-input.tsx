"use client"

import { createParts, definePrimitive, environment, field, locale, presence } from "@isbatak/ark-kit/react"
import { ark } from "@isbatak/ark-kit/react/factory"
import type { DateSegment } from "@zag-js/date-input"
import * as popover from "@zag-js/popover"
import { type ComponentProps, Fragment, type ReactNode } from "react"
import { createSlotRecipeContext } from "@isbatak/panda-ds/jsx"
import { timeInput } from "@isbatak/panda-ds/recipes"

import { createListCollection } from "../collection"
import { Icon } from "../icon/icon"
import {
  ScrollPickerControl,
  ScrollPickerIndicator,
  ScrollPickerRoot,
  type ScrollPickerRootProps,
  ScrollPickerViewport,
} from "../scroll-picker/scroll-picker"
import { moveColumnFocus, type TimeColumnItem, type TimeColumnOptions, timeInputMachine } from "./time-input-machine"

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

function TimeInputRootBase({ open, defaultOpen, onOpenChange, positioning, ...props }: TimeInputRootBaseProps) {
  return (
    <TimePopover.Root
      lazyMount
      unmountOnExit
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      positioning={{ placement: "bottom-start", ...positioning }}
    >
      <TimeField.Root {...props} />
    </TimePopover.Root>
  )
}

export const TimeInputRoot = withProvider(TimeInputRootBase, "root")
export type TimeInputRootProps = ComponentProps<typeof TimeInputRoot>

export const TimeInputLabel = withContext(TimeField.Label, "label")
export type TimeInputLabelProps = ComponentProps<typeof TimeInputLabel>

function TimeInputControlBase(props: ComponentProps<typeof TimeField.Control>) {
  const { api } = TimePopover.useContext()!
  return <TimeField.Control {...api.getAnchorProps()} {...props} />
}

export const TimeInputControl = withContext(TimeInputControlBase, "control")
export type TimeInputControlProps = ComponentProps<typeof TimeInputControl>

export const TimeInputSegmentGroup = withContext(TimeField.SegmentGroup, "segmentGroup")
export type TimeInputSegmentGroupProps = ComponentProps<typeof TimeInputSegmentGroup>

function SegmentText({ children, ...props }: ComponentProps<typeof TimeField.Segment>) {
  return <TimeField.Segment {...props}>{children ?? props.segment.text}</TimeField.Segment>
}

export const TimeInputSegment = withContext(SegmentText, "segment")
export type TimeInputSegmentProps = ComponentProps<typeof TimeInputSegment>

export interface TimeInputSegmentContextProps {
  children: (segment: DateSegment) => ReactNode
}

/** Renders its children for every segment of the time. */
export function TimeInputSegmentContext({ children }: TimeInputSegmentContextProps) {
  const { api } = TimeField.useContext()!
  return api
    .getSegments()
    .map((segment, position) => <Fragment key={`${segment.type}-${position}`}>{children(segment)}</Fragment>)
}

export type TimeInputSegmentsProps = Omit<TimeInputSegmentProps, "segment">

export function TimeInputSegments(props: TimeInputSegmentsProps) {
  return (
    <TimeInputSegmentContext>{(segment) => <TimeInputSegment segment={segment} {...props} />}</TimeInputSegmentContext>
  )
}

export const TimeInputIndicatorGroup = withContext(ark.div, "indicatorGroup")
export type TimeInputIndicatorGroupProps = ComponentProps<typeof TimeInputIndicatorGroup>

function TimeInputTriggerBase({ children, ...props }: ComponentProps<typeof TimePopover.Trigger>) {
  const { disabled, readOnly } = TimeField.useContext()!.api.getRootState()
  return (
    <TimePopover.Trigger
      data-time-input-trigger=""
      aria-label="Choose time"
      disabled={disabled || readOnly || undefined}
      {...props}
    >
      {children ?? <Icon name="clock" />}
    </TimePopover.Trigger>
  )
}

export const TimeInputTrigger = withContext(TimeInputTriggerBase, "trigger")
export type TimeInputTriggerProps = ComponentProps<typeof TimeInputTrigger>

function TimeInputClearTriggerBase({ children, onClick, ...props }: ComponentProps<typeof ark.button>) {
  const { api } = TimeField.useContext()!
  const { disabled, readOnly } = api.getRootState()
  return (
    <ark.button
      type="button"
      data-time-input-clear-trigger=""
      aria-label="Clear time"
      hidden={!api.value}
      disabled={disabled || readOnly}
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented) return
        api.clearValue()
        api.focus()
      }}
      {...props}
    >
      {children ?? <Icon name="close" />}
    </ark.button>
  )
}

export const TimeInputClearTrigger = withContext(TimeInputClearTriggerBase, "clearTrigger")
export type TimeInputClearTriggerProps = ComponentProps<typeof TimeInputClearTrigger>

export const TimeInputPositioner = withContext(TimePopover.Positioner, "positioner")
export type TimeInputPositionerProps = ComponentProps<typeof TimeInputPositioner>

function TimeInputContentBase({ children, ...props }: ComponentProps<typeof TimePopover.Content>) {
  const { api } = TimeField.useContext()!
  return (
    <TimePopover.Content aria-labelledby={api.getSegmentGroupProps()["aria-labelledby"]} {...props}>
      {children ?? <TimeInputColumns />}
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

function TimeInputColumnBase({ unit, step, children, ...props }: TimeInputColumnBaseProps) {
  const { api } = TimeField.useContext()!
  const column = api.getColumn({ unit, step })
  const { disabled, readOnly } = api.getRootState()
  return (
    <ScrollPickerRoot
      size="sm"
      aria-label={column.label}
      disabled={disabled}
      readOnly={readOnly}
      {...props}
      collection={createListCollection({ items: column.items, isItemDisabled: (item) => item.disabled })}
      value={column.value}
      onValueChange={({ value, reason }) => {
        if (value != null && reason) column.setValue(value)
      }}
    >
      {children ?? (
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

function TimeInputColumnsBase({ minuteStep, secondStep, children, onKeyDown, ...props }: TimeInputColumnsBaseProps) {
  const { units } = TimeField.useContext()!.api
  const popoverApi = TimePopover.useContext()!.api
  const steps = { hour: undefined, minute: minuteStep, second: secondStep, dayPeriod: undefined }
  return (
    <ark.div
      {...props}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.defaultPrevented) return
        if (event.key === "Enter") {
          event.preventDefault()
          popoverApi.setOpen(false)
        } else moveColumnFocus(event.nativeEvent, event.currentTarget)
      }}
    >
      {children ?? units.map((unit) => <TimeInputColumn key={unit} unit={unit} step={steps[unit]} />)}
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
