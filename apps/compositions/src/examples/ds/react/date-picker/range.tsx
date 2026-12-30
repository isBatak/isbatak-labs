import { Portal } from "@isbatak/react-ui/portal"
import { DatePicker } from "@isbatak/react-ui/date-picker"

export function DatePickerRangeDemo() {
  return (
    <DatePicker.Root selectionMode="range" maxW="sm">
      <DatePicker.Label>Trip dates</DatePicker.Label>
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
