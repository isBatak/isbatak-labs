"use client"

import { ark } from "@isbatak/ark-kit/react/factory"
import { type ComponentProps, useState } from "react"
import { createSlotRecipeContext } from "@isbatak/panda-ds/jsx"
import { datePicker } from "@isbatak/panda-ds/recipes"

import {
  DateInputControl,
  DateInputHiddenInput,
  DateInputPropsProvider,
  DateInputRoot,
  type DateInputRootProps,
  DateInputSegmentGroup,
  DateInputSegments,
} from "../date-input/date-input"
import { Icon } from "../icon/icon"
import { DatePicker, DatePickerTableBase, DatePickerValueTextBase, useDatePickerContext } from "./date-picker-parts"
import { createTypedValue } from "./typed-value"

const { withProvider, withContext } = createSlotRecipeContext(datePicker)

const StyledDatePickerRoot = withProvider(DatePicker.Root, "root")
export type DatePickerRootProps = ComponentProps<typeof StyledDatePickerRoot>

export function DatePickerRoot({ children, ...props }: DatePickerRootProps) {
  return (
    <StyledDatePickerRoot {...props}>
      <DateInputPropsProvider value={{ size: props.size, variant: props.variant }}>{children}</DateInputPropsProvider>
    </StyledDatePickerRoot>
  )
}

const StyledDatePickerRootProvider = withProvider(DatePicker.RootProvider, "root")
export type DatePickerRootProviderProps = ComponentProps<typeof StyledDatePickerRootProvider>

export function DatePickerRootProvider({ children, ...props }: DatePickerRootProviderProps) {
  return (
    <StyledDatePickerRootProvider {...props}>
      <DateInputPropsProvider value={{ size: props.size, variant: props.variant }}>{children}</DateInputPropsProvider>
    </StyledDatePickerRootProvider>
  )
}

export const DatePickerLabel = withContext(DatePicker.Label, "label")
export type DatePickerLabelProps = ComponentProps<typeof DatePickerLabel>

export const DatePickerControl = withContext(DatePicker.Control, "control")
export type DatePickerControlProps = ComponentProps<typeof DatePickerControl>

function PickerDateInput({ children, ...props }: DateInputRootProps) {
  const { api, service } = DatePicker.useContext()!
  const [toValue] = useState(createTypedValue)
  const isRange = service.prop("selectionMode") === "range"
  return (
    <DateInputRoot
      locale={service.prop("locale")}
      timeZone={service.prop("timeZone")}
      min={service.prop("min")}
      max={service.prop("max")}
      unavailable={service.prop("unavailable")}
      name={service.prop("name")}
      disabled={api.getInputProps().disabled}
      readOnly={service.prop("readOnly")}
      invalid={service.prop("invalid")}
      required={service.prop("required")}
      selectionMode={isRange ? "range" : "single"}
      ids={{
        label: () => api.getLabelProps().id!,
        hiddenInput: (index) => api.getInputProps({ index }).id!,
      }}
      value={api.value}
      onValueChange={(details) => {
        const value = toValue(details.value)
        if (value?.length) api.setValue(value)
        else if (value) api.clearValue({ focus: false })
      }}
      {...props}
    >
      {children ?? (
        <>
          <DateInputControl>
            <DateInputSegmentGroup index={0}>
              <DateInputSegments />
            </DateInputSegmentGroup>
            {isRange && (
              <DateInputSegmentGroup index={1}>
                <DateInputSegments />
              </DateInputSegmentGroup>
            )}
          </DateInputControl>
          <DateInputHiddenInput index={0} />
          {isRange && <DateInputHiddenInput index={1} />}
        </>
      )}
    </DateInputRoot>
  )
}

/** A `DateInput` that edits the picker's value, with a segment group for each end of a range. */
export const DatePickerDateInput = withContext(PickerDateInput, "dateInput")
export type DatePickerDateInputProps = ComponentProps<typeof DatePickerDateInput>

export const DatePickerInput = withContext(DatePicker.Input, "input")
export type DatePickerInputProps = ComponentProps<typeof DatePickerInput>

export const DatePickerIndicatorGroup = withContext(ark.div, "indicatorGroup")
export type DatePickerIndicatorGroupProps = ComponentProps<typeof DatePickerIndicatorGroup>

export const DatePickerPositioner = withContext(DatePicker.Positioner, "positioner")
export type DatePickerPositionerProps = ComponentProps<typeof DatePickerPositioner>

export const DatePickerContent = withContext(DatePicker.Content, "content")
export type DatePickerContentProps = ComponentProps<typeof DatePickerContent>

export const DatePickerView = withContext(DatePicker.View, "view")
export type DatePickerViewProps = ComponentProps<typeof DatePickerView>

export const DatePickerViewControl = withContext(DatePicker.ViewControl, "viewControl")
export type DatePickerViewControlProps = ComponentProps<typeof DatePickerViewControl>

export const DatePickerViewTrigger = withContext(DatePicker.ViewTrigger, "viewTrigger")
export type DatePickerViewTriggerProps = ComponentProps<typeof DatePickerViewTrigger>

export const DatePickerRangeText = withContext(DatePicker.RangeText, "rangeText")
export type DatePickerRangeTextProps = ComponentProps<typeof DatePickerRangeText>

export const DatePickerValueText = withContext(DatePickerValueTextBase, "valueText")
export type DatePickerValueTextProps = ComponentProps<typeof DatePickerValueText>

export const DatePickerTable = withContext(DatePickerTableBase, "table")
export type DatePickerTableProps = ComponentProps<typeof DatePickerTable>

export const DatePickerTableHead = withContext(DatePicker.TableHead, "tableHead")
export type DatePickerTableHeadProps = ComponentProps<typeof DatePickerTableHead>

export const DatePickerTableBody = withContext(DatePicker.TableBody, "tableBody")
export type DatePickerTableBodyProps = ComponentProps<typeof DatePickerTableBody>

export const DatePickerTableRow = withContext(DatePicker.TableRow, "tableRow")
export type DatePickerTableRowProps = ComponentProps<typeof DatePickerTableRow>

export const DatePickerTableHeader = withContext(DatePicker.TableHeader, "tableHeader")
export type DatePickerTableHeaderProps = ComponentProps<typeof DatePickerTableHeader>

export const DatePickerTableCell = withContext(DatePicker.TableCell, "tableCell")
export type DatePickerTableCellProps = ComponentProps<typeof DatePickerTableCell>

export const DatePickerTableCellTrigger = withContext(DatePicker.TableCellTrigger, "tableCellTrigger")
export type DatePickerTableCellTriggerProps = ComponentProps<typeof DatePickerTableCellTrigger>

export const DatePickerMonthSelect = withContext(DatePicker.MonthSelect, "monthSelect")
export type DatePickerMonthSelectProps = ComponentProps<typeof DatePickerMonthSelect>

export const DatePickerYearSelect = withContext(DatePicker.YearSelect, "yearSelect")
export type DatePickerYearSelectProps = ComponentProps<typeof DatePickerYearSelect>

export const DatePickerPresetTrigger = withContext(DatePicker.PresetTrigger, "presetTrigger")
export type DatePickerPresetTriggerProps = ComponentProps<typeof DatePickerPresetTrigger>

const StyledDatePickerTrigger = withContext(DatePicker.Trigger, "trigger")
export type DatePickerTriggerProps = ComponentProps<typeof StyledDatePickerTrigger>

export function DatePickerTrigger({ children, ...props }: DatePickerTriggerProps) {
  return <StyledDatePickerTrigger {...props}>{children ?? <Icon name="calendar" />}</StyledDatePickerTrigger>
}

const StyledDatePickerClearTrigger = withContext(DatePicker.ClearTrigger, "clearTrigger")
export type DatePickerClearTriggerProps = ComponentProps<typeof StyledDatePickerClearTrigger>

export function DatePickerClearTrigger({ children, ...props }: DatePickerClearTriggerProps) {
  return (
    <StyledDatePickerClearTrigger aria-label="Clear date" {...props}>
      {children ?? <Icon name="close" />}
    </StyledDatePickerClearTrigger>
  )
}

const StyledDatePickerPrevTrigger = withContext(DatePicker.PrevTrigger, "prevTrigger")
export type DatePickerPrevTriggerProps = ComponentProps<typeof StyledDatePickerPrevTrigger>

export function DatePickerPrevTrigger({ children, ...props }: DatePickerPrevTriggerProps) {
  return (
    <StyledDatePickerPrevTrigger {...props}>{children ?? <Icon name="chevron-left" />}</StyledDatePickerPrevTrigger>
  )
}

const StyledDatePickerNextTrigger = withContext(DatePicker.NextTrigger, "nextTrigger")
export type DatePickerNextTriggerProps = ComponentProps<typeof StyledDatePickerNextTrigger>

export function DatePickerNextTrigger({ children, ...props }: DatePickerNextTriggerProps) {
  return (
    <StyledDatePickerNextTrigger {...props}>{children ?? <Icon name="chevron-right" />}</StyledDatePickerNextTrigger>
  )
}

export type DatePickerHeaderProps = DatePickerViewControlProps

export function DatePickerHeader(props: DatePickerHeaderProps) {
  return (
    <DatePickerViewControl {...props}>
      <DatePickerPrevTrigger />
      <DatePickerViewTrigger>
        <DatePickerRangeText />
      </DatePickerViewTrigger>
      <DatePickerNextTrigger />
    </DatePickerViewControl>
  )
}

export type DatePickerDayTableProps = DatePickerTableProps

export function DatePickerDayTable(props: DatePickerDayTableProps) {
  const { api: datePicker } = useDatePickerContext()!
  return (
    <DatePickerTable {...props}>
      <DatePickerTableHead>
        <DatePickerTableRow>
          {datePicker.weekDays.map((weekDay) => (
            <DatePickerTableHeader key={weekDay.long}>{weekDay.narrow}</DatePickerTableHeader>
          ))}
        </DatePickerTableRow>
      </DatePickerTableHead>
      <DatePickerTableBody>
        {datePicker.weeks.map((week) => (
          <DatePickerTableRow key={week[0]?.toString()}>
            {week.map((day) => (
              <DatePickerTableCell key={day.toString()} value={day}>
                <DatePickerTableCellTrigger>{day.day}</DatePickerTableCellTrigger>
              </DatePickerTableCell>
            ))}
          </DatePickerTableRow>
        ))}
      </DatePickerTableBody>
    </DatePickerTable>
  )
}

export type DatePickerMonthTableProps = DatePickerTableProps

export function DatePickerMonthTable(props: DatePickerMonthTableProps) {
  const { api: datePicker } = useDatePickerContext()!
  return (
    <DatePickerTable columns={4} {...props}>
      <DatePickerTableBody>
        {datePicker.getMonthsGrid({ columns: 4, format: "short" }).map((months) => (
          <DatePickerTableRow key={months[0]?.value}>
            {months.map((month) => (
              <DatePickerTableCell key={month.value} value={month.value}>
                <DatePickerTableCellTrigger>{month.label}</DatePickerTableCellTrigger>
              </DatePickerTableCell>
            ))}
          </DatePickerTableRow>
        ))}
      </DatePickerTableBody>
    </DatePickerTable>
  )
}

export type DatePickerYearTableProps = DatePickerTableProps

export function DatePickerYearTable(props: DatePickerYearTableProps) {
  const { api: datePicker } = useDatePickerContext()!
  return (
    <DatePickerTable columns={4} {...props}>
      <DatePickerTableBody>
        {datePicker.getYearsGrid({ columns: 4 }).map((years) => (
          <DatePickerTableRow key={years[0]?.value}>
            {years.map((year) => (
              <DatePickerTableCell key={year.value} value={year.value}>
                <DatePickerTableCellTrigger>{year.label}</DatePickerTableCellTrigger>
              </DatePickerTableCell>
            ))}
          </DatePickerTableRow>
        ))}
      </DatePickerTableBody>
    </DatePickerTable>
  )
}

export const DatePickerContext = DatePicker.Context
export type DatePickerContextProps = ComponentProps<typeof DatePickerContext>
