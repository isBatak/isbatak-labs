<script module lang="ts">
  import type { DatePickerTableProps } from "./date-picker-table.svelte"

  export type DatePickerYearTableProps = DatePickerTableProps
</script>

<script lang="ts">
  import { DatePicker } from "./date-picker-parts"

  import DatePickerTableBody from "./date-picker-table-body.svelte"
  import DatePickerTableCellTrigger from "./date-picker-table-cell-trigger.svelte"
  import DatePickerTableCell from "./date-picker-table-cell.svelte"
  import DatePickerTableRow from "./date-picker-table-row.svelte"
  import DatePickerTable from "./date-picker-table.svelte"

  let { ...props }: DatePickerYearTableProps = $props()
  const datePicker = DatePicker.useContext()!
</script>

<DatePickerTable columns={4} {...props}>
  <DatePickerTableBody>
    {#each datePicker.api.getYearsGrid({ columns: 4 }) as years (years[0]?.value)}
      <DatePickerTableRow>
        {#each years as year (year.value)}
          <DatePickerTableCell value={year.value}>
            <DatePickerTableCellTrigger>{year.label}</DatePickerTableCellTrigger>
          </DatePickerTableCell>
        {/each}
      </DatePickerTableRow>
    {/each}
  </DatePickerTableBody>
</DatePickerTable>
