import { DatePicker, parseDate } from "@isbatak/solid-ui/date-picker"
import { Portal } from "@solidjs/web"

export function DatePickerMinMaxDemo() {
  return (
    <DatePicker.Root min={parseDate("2026-11-01")} max={parseDate("2026-11-30")} maxW="xs">
      <DatePicker.Label>Delivery date</DatePicker.Label>
      <DatePicker.Control>
        <DatePicker.DateInput />
        <DatePicker.IndicatorGroup>
          <DatePicker.Trigger />
        </DatePicker.IndicatorGroup>
      </DatePicker.Control>
      <Portal>
        <DatePicker.Positioner>
          <DatePicker.Content>
            <DatePicker.View view="day">
              <DatePicker.Header />
              <DatePicker.DayTable />
            </DatePicker.View>
            <DatePicker.View view="month">
              <DatePicker.Header />
              <DatePicker.MonthTable />
            </DatePicker.View>
            <DatePicker.View view="year">
              <DatePicker.Header />
              <DatePicker.YearTable />
            </DatePicker.View>
          </DatePicker.Content>
        </DatePicker.Positioner>
      </Portal>
    </DatePicker.Root>
  )
}
