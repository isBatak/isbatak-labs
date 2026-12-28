import {
  ark,
  createParts,
  definePrimitive,
  environment,
  field,
  type HTMLArkProps,
  locale,
  presence,
} from "@isbatak/ark-kit/solid"
import * as machine from "@zag-js/date-picker"
import type { NormalizeProps, PropTypes } from "@zag-js/types"
import type { ComponentProps, JSX } from "@solidjs/web"
import { type Accessor, createUniqueId, For, omit, Show } from "solid-js"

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
      children: (api) => (
        <>{[...new Set([api().visibleRangeText.start, api().visibleRangeText.end])].filter(Boolean).join(" - ")}</>
      ),
    },
    monthSelect: {
      tag: "select",
      children: (api) => (
        <For each={api().getMonths()} keyed={(month) => month.value}>
          {(month) => <option value={month().value}>{month().label}</option>}
        </For>
      ),
    },
    yearSelect: {
      tag: "select",
      children: (api) => (
        <For each={api().getYears()} keyed={(year) => year.value}>
          {(year) => <option value={year().value}>{year().label}</option>}
        </For>
      ),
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
  const id = createUniqueId()
  return <DatePicker.Table id={id} {...props} />
}

export interface DatePickerValueTextRenderProps {
  value: machine.DateValue
  index: Accessor<number>
  valueAsString: Accessor<string | undefined>
  remove: () => void
}

export interface DatePickerValueTextBaseProps extends Omit<HTMLArkProps<"span">, "children"> {
  /** What shows while no date is picked. */
  placeholder?: string | undefined
  /** What goes between several dates. */
  separator?: string | undefined
  /** Renders each date. */
  children?: ((props: DatePickerValueTextRenderProps) => JSX.Element) | undefined
}

export function DatePickerValueTextBase(props: DatePickerValueTextBaseProps) {
  const { api, service } = DatePicker.useContext()!
  const rest = omit(props, "children", "placeholder", "separator")
  return (
    <Show
      when={props.children}
      fallback={
        <ark.span data-date-picker-value-text={service.scope.id} {...rest}>
          {api().valueAsString.join(props.separator ?? ", ") || props.placeholder}
        </ark.span>
      }
    >
      {(render) => (
        <For each={api().value} fallback={props.placeholder}>
          {(value, index) =>
            render()({
              value,
              index,
              valueAsString: () => api().valueAsString[index()],
              remove: () => api().setValue(api().value.filter((_, other) => other !== index())),
            })
          }
        </For>
      )}
    </Show>
  )
}
