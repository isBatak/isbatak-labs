import {
  ark,
  createParts,
  definePrimitive,
  environment,
  field,
  type HTMLArkProps,
  locale,
  type PartComponent,
  presence,
} from "@isbatak/ark-kit/vue"
import * as machine from "@zag-js/date-picker"
import type { NormalizeProps, PropTypes } from "@zag-js/types"
import { type Component, defineComponent, h } from "vue"

import { withGeneratedId } from "../../utils/with-generated-id"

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
      children: (api) => api.getMonths().map(({ value, label }) => h("option", { key: value, value }, label)),
    },
    yearSelect: {
      tag: "select",
      children: (api) => api.getYears().map(({ value, label }) => h("option", { key: value, value }, label)),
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

export const DatePickerTableBase = withGeneratedId(DatePicker.Table, "DatePickerTableBase")

export interface DatePickerValueTextRenderProps {
  value: machine.DateValue
  index: number
  valueAsString: string
  remove: () => void
}

export interface DatePickerValueTextBaseProps extends HTMLArkProps<"span"> {
  /** What shows while no date is picked. */
  placeholder?: string | undefined
  /** What goes between several dates. */
  separator?: string | undefined
}

/** Shows the dates as text, or renders each one: `<DatePicker.ValueText v-slot="{ valueAsString, remove }">`. */
export const DatePickerValueTextBase = defineComponent({
  name: "DatePickerValueTextBase",
  inheritAttrs: false,
  props: { placeholder: String, separator: { type: String, default: ", " } },
  setup(props, { attrs, slots }) {
    const { api, service } = DatePicker.useContext()!
    return () => {
      const { value, valueAsString, setValue } = api.value
      if (!slots.default)
        return h(
          ark.span as Component,
          { "data-date-picker-value-text": service.scope.id, ...attrs },
          () => valueAsString.join(props.separator) || props.placeholder,
        )
      if (!value.length) return props.placeholder
      return value.map((date, index) =>
        slots.default?.({
          value: date,
          index,
          valueAsString: valueAsString[index],
          remove: () => setValue(value.filter((_, other) => other !== index)),
        }),
      )
    }
  },
}) as unknown as PartComponent<
  DatePickerValueTextBaseProps,
  { default?: (props: DatePickerValueTextRenderProps) => any }
>
