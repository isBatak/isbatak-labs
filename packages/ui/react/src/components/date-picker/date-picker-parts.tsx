"use client"

import { createParts, definePrimitive, environment, field, locale, presence } from "@isbatak/ark-kit/react"
import { ark, type HTMLArkProps } from "@isbatak/ark-kit/react/factory"
import * as machine from "@zag-js/date-picker"
import type { NormalizeProps, PropTypes } from "@zag-js/types"
import { type ComponentProps, Fragment, type ReactNode, useId } from "react"

interface CellProps extends Omit<machine.DayTableCellProps, "value"> {
  value: machine.DateValue | number
  view?: machine.DateView | undefined
}

function connect<T extends PropTypes>(service: machine.Service, normalize: NormalizeProps<T>) {
  const api = machine.connect(service, normalize)
  return {
    ...api,
    getPrevTriggerProps: api.getPreviousTriggerProps,
    getTableCellProps: ({ view, ...props }: CellProps) => {
      if (view === "month") return api.getMonthTableCellProps(props as machine.TableCellProps)
      if (view === "year") return api.getYearTableCellProps(props as machine.TableCellProps)
      return api.getDayTableCellProps(props as machine.DayTableCellProps)
    },
    getTableCellTriggerProps: ({ view, ...props }: CellProps) => {
      if (view === "month") return api.getMonthTableCellTriggerProps(props as machine.TableCellProps)
      if (view === "year") return api.getYearTableCellTriggerProps(props as machine.TableCellProps)
      return api.getDayTableCellTriggerProps(props as machine.DayTableCellProps)
    },
  }
}

const inView = { from: "view", props: [], fallback: { view: "day" } } as const
const inTable = { from: "table", props: [] } as const

const indexed = (id: string) => (index: number) => (index ? `${id}:${index}` : id)

export const DatePicker = createParts(
  definePrimitive({
    ...machine,
    connect,
    tableCellProps: ["value", "disabled", "visibleRange", "columns"] as const,
  }),
  {
    root: "div",
    label: { tag: "label", props: ["index"] },
    control: "div",
    input: "input",
    trigger: "button",
    clearTrigger: "button",
    presetTrigger: "button",
    positioner: "div",
    content: "div",
    view: { tag: "div", scope: true },
    viewControl: { tag: "div", ...inView },
    viewTrigger: { tag: "button", ...inView },
    prevTrigger: { tag: "button", ...inView },
    nextTrigger: { tag: "button", ...inView },
    rangeText: {
      tag: "div",
      children: ({ visibleRangeText: { start, end } }) => [...new Set([start, end])].filter(Boolean).join(" - "),
    },
    monthSelect: {
      tag: "select",
      children: (api) =>
        api.getMonths().map((month) => (
          <option key={month.value} value={month.value}>
            {month.label}
          </option>
        )),
    },
    yearSelect: {
      tag: "select",
      children: (api) =>
        api.getYears().map((year) => (
          <option key={year.value} value={year.value}>
            {year.label}
          </option>
        )),
    },
    table: { tag: "table", from: "view", fallback: { view: "day" }, scope: true },
    tableHead: { tag: "thead", ...inTable },
    tableBody: { tag: "tbody", ...inTable },
    tableRow: { tag: "tr", ...inTable },
    tableHeader: { tag: "th", ...inTable },
    tableCell: { tag: "td", from: "table", scope: true },
    tableCellTrigger: { tag: "div", from: "tableCell", props: [] },
  },
  [
    locale,
    environment,
    field({ ids: (ids) => ({ label: indexed(ids.label), input: indexed(ids.control) }) }),
    presence({ parts: "content", gate: ["positioner"], controls: ["trigger"] }),
  ],
)

export const parseDate = machine.parse

export const useDatePicker = DatePicker.useMachine
export const useDatePickerContext = DatePicker.useContext
export type UseDatePickerProps = NonNullable<Parameters<typeof useDatePicker>[0]>
export type UseDatePickerReturn = ReturnType<typeof useDatePicker>

export function DatePickerTableBase(props: ComponentProps<typeof DatePicker.Table>) {
  const id = useId()
  return <DatePicker.Table id={id} {...props} />
}

export interface DatePickerValueTextRenderProps {
  value: machine.DateValue
  index: number
  valueAsString: string | undefined
  remove: () => void
}

export interface DatePickerValueTextBaseProps extends Omit<HTMLArkProps<"span">, "children"> {
  /** What shows while no date is picked. */
  placeholder?: string | undefined
  /** What goes between several dates. */
  separator?: string | undefined
  /** Renders each date. */
  children?: ((props: DatePickerValueTextRenderProps) => ReactNode) | undefined
}

export function DatePickerValueTextBase({
  children,
  placeholder,
  separator = ", ",
  ...props
}: DatePickerValueTextBaseProps) {
  const { api, service } = DatePicker.useContext()!
  if (!children)
    return (
      <ark.span data-date-picker-value-text={service.scope.id} {...props}>
        {api.valueAsString.join(separator) || placeholder}
      </ark.span>
    )
  if (!api.value.length) return <>{placeholder}</>
  return (
    <>
      {api.value.map((value, index) => (
        <Fragment key={value.toString()}>
          {children({
            value,
            index,
            valueAsString: api.valueAsString[index],
            remove: () => api.setValue(api.value.filter((_, other) => other !== index)),
          })}
        </Fragment>
      ))}
    </>
  )
}
