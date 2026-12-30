<script lang="ts">
  import { DatePicker, parseDate } from "@isbatak/svelte-ui/date-picker"
  import { Portal } from "@isbatak/svelte-ui/portal"
  import { css } from "styled-system/css"
</script>

<DatePicker.Root defaultValue={[parseDate("2026-11-08")]} class={css({ maxW: "xs" })}>
  <DatePicker.Label>Date</DatePicker.Label>
  <DatePicker.Control>
    <DatePicker.DateInput />
    <DatePicker.IndicatorGroup>
      <DatePicker.ClearTrigger />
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
