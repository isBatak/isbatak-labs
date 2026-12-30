import { CalendarDateTime, parseDateTime } from "@internationalized/date"
import type { Machine, Service } from "@zag-js/core"
import * as dateInput from "@zag-js/date-input"
import type { NormalizeProps, PropTypes } from "@zag-js/types"

export type TimeGranularity = "hour" | "minute" | "second"
export type TimeUnit = TimeGranularity | "dayPeriod"

export interface TimeInputValueChangeDetails {
  /** The new time, or an empty string once it is cleared. */
  value: string
}

type DateInputKey =
  | "dir"
  | "disabled"
  | "field"
  | "form"
  | "getRootNode"
  | "hourCycle"
  | "id"
  | "ids"
  | "invalid"
  | "locale"
  | "name"
  | "onFocusChange"
  | "readOnly"
  | "required"
  | "shouldForceLeadingZeros"
  | "translations"

export interface TimeInputMachineProps extends Pick<dateInput.Props, DateInputKey> {
  /** The time as `HH:mm`, or `HH:mm:ss` with `granularity="second"`. Empty while no time is set. */
  value?: string | undefined
  /** The time at first, when you don't control it. */
  defaultValue?: string | undefined
  /** Called when the time changes. */
  onValueChange?: ((details: TimeInputValueChangeDetails) => void) | undefined
  /** The earliest time that can be picked, such as `09:00`. */
  min?: string | undefined
  /** The latest time that can be picked, such as `17:30`. */
  max?: string | undefined
  /**
   * The smallest unit people can edit.
   * @default "minute"
   */
  granularity?: TimeGranularity | undefined
}

export interface TimeColumnOptions {
  /** The part of the time that the column sets. */
  unit: TimeUnit
  /**
   * The gap between two options, such as `15` for quarter hours.
   * @default 1
   */
  step?: number | undefined
}

export interface TimeColumnItem {
  value: string
  label: string
  disabled: boolean
}

type DateInputSchema = dateInput.Machine extends Machine<infer S> ? S : never
type TimeInputSchema = Omit<DateInputSchema, "props"> & { props: TimeInputMachineProps }

const secondsIn: Record<TimeUnit, number> = { hour: 3600, minute: 60, second: 1, dayPeriod: 43200 }

const midnight = new CalendarDateTime(2000, 1, 1)

const isTimeUnit = (type: string): type is TimeUnit => type in secondsIn

const timeOf = (date: dateInput.DateValue) => {
  const { hour, minute, second } = date as CalendarDateTime
  return midnight.set({ hour, minute, second })
}

const secondsOf = ({ hour, minute, second }: CalendarDateTime) => hour * 3600 + minute * 60 + second

const parseTime = (time: string) => parseDateTime(`2000-01-01T${time}`)

const optionalTime = (time: string | undefined) => (time ? parseTime(time) : undefined)

const valueOf = (time: string | undefined) => (time === undefined ? undefined : time ? [parseTime(time)] : [])

function formatTime(date: dateInput.DateValue, granularity: TimeGranularity | undefined) {
  const time = timeOf(date).toString().split("T")[1]!
  return granularity === "second" ? time : time.slice(0, 5)
}

const machine = {
  ...dateInput.machine,
  props(params: { props: TimeInputMachineProps }) {
    const { value, defaultValue, onValueChange, min, max, granularity = "minute", ...props } = params.props
    return dateInput.machine.props!({
      ...params,
      props: {
        ...props,
        granularity,
        maxGranularity: "hour",
        timeZone: "UTC",
        defaultPlaceholderValue: midnight,
        value: valueOf(value),
        defaultValue: valueOf(defaultValue),
        min: optionalTime(min),
        max: optionalTime(max),
        format: (date: dateInput.DateValue) => formatTime(date, granularity),
        onValueChange: (details: dateInput.ValueChangeDetails) =>
          onValueChange?.({ value: details.value[0] ? formatTime(details.value[0], granularity) : "" }),
      },
    } as unknown as Parameters<NonNullable<typeof dateInput.machine.props>>[0])
  },
} as unknown as Machine<TimeInputSchema>

function connect<T extends PropTypes>(timeService: Service<TimeInputSchema>, normalize: NormalizeProps<T>) {
  const service = timeService as unknown as dateInput.Service
  const api = dateInput.connect(service, normalize)
  const granularity = service.prop("granularity") as TimeGranularity
  const formatter = service.prop("formatter")
  const min = service.prop("min") as CalendarDateTime | undefined
  const max = service.prop("max") as CalendarDateTime | undefined
  const time = api.value[0] && timeOf(api.value[0])

  const clamp = (value: CalendarDateTime) => {
    if (min && value.compare(min) < 0) return min
    if (max && value.compare(max) > 0) return max
    return value
  }

  const units = api
    .getSegments()
    .map((segment) => segment.type)
    .filter(isTimeUnit)

  const hoursInCycle = units.includes("dayPeriod") ? 12 : 24

  const indexOf = (unit: TimeUnit, value: CalendarDateTime) => {
    if (unit === "dayPeriod") return value.hour < 12 ? 0 : 1
    return unit === "hour" ? value.hour % hoursInCycle : value[unit]
  }

  const withIndex = (unit: TimeUnit, index: number, value: CalendarDateTime) => {
    if (unit === "dayPeriod") return value.set({ hour: (value.hour % 12) + index * 12 })
    if (unit === "hour") return value.set({ hour: value.hour - (value.hour % hoursInCycle) + index })
    return value.set({ [unit]: index })
  }

  const isOutOfRange = (unit: TimeUnit, value: CalendarDateTime) => {
    const start = Math.floor(secondsOf(value) / secondsIn[unit]) * secondsIn[unit]
    const end = start + secondsIn[unit] - 1
    return Boolean((min && end < secondsOf(min)) || (max && start > secondsOf(max)))
  }

  const labelOf = (unit: TimeUnit, value: CalendarDateTime) =>
    formatter.formatToParts(value.toDate("UTC")).find((part) => part.type === unit)?.value ?? ""

  const getColumn = ({ unit, step = 1 }: TimeColumnOptions) => {
    const base = time ?? clamp(midnight)
    const selected = time && indexOf(unit, time)
    const count = unit === "dayPeriod" ? 2 : unit === "hour" ? hoursInCycle : 60
    const items: TimeColumnItem[] = []
    for (let index = 0; index < count; index++) {
      if (index % step !== 0 && index !== selected) continue
      const value = withIndex(unit, index, base)
      items.push({ value: String(index), label: labelOf(unit, value), disabled: isOutOfRange(unit, value) })
    }
    return {
      items,
      value: selected === undefined ? null : String(selected),
      label: new Intl.DisplayNames(service.prop("locale"), { type: "dateTimeField" }).of(unit),
      setValue: (value: string) => api.setValue([clamp(withIndex(unit, Number(value), base))]),
    }
  }

  return {
    ...api,
    value: time ? formatTime(time, granularity) : "",
    setValue: (value: string) => (value ? api.setValue([parseTime(value)]) : api.clearValue()),
    getSegmentGroupState: (props?: dateInput.SegmentGroupProps) => ({
      ...api.getSegmentGroupState(props),
      index: props?.index,
    }),
    units,
    getColumn,
  }
}

const props = [
  "defaultValue",
  "dir",
  "disabled",
  "field",
  "form",
  "getRootNode",
  "granularity",
  "hourCycle",
  "id",
  "ids",
  "invalid",
  "locale",
  "max",
  "min",
  "name",
  "onFocusChange",
  "onValueChange",
  "readOnly",
  "required",
  "shouldForceLeadingZeros",
  "translations",
  "value",
] as const

export const timeInputMachine = { name: "time-input", anatomy: dateInput.anatomy, machine, connect, props }

/** Moves focus to the column before or after the focused one. */
export function moveColumnFocus(event: KeyboardEvent, columns: HTMLElement) {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return
  const pickers = Array.from(columns.querySelectorAll<HTMLElement>("[role=spinbutton]"))
  const isForward = (event.key === "ArrowRight") === (getComputedStyle(columns).direction !== "rtl")
  const next = pickers[pickers.indexOf(event.target as HTMLElement) + (isForward ? 1 : -1)]
  if (!next) return
  event.preventDefault()
  next.focus()
}
