<script module lang="ts">
  import type { DatePickerTableProps } from "./date-picker-table.svelte"

  export type DatePickerMonthTableProps = DatePickerTableProps
</script>

<script lang="ts">
  import { DatePicker } from "./date-picker-parts"

  import DatePickerTableBody from "./date-picker-table-body.svelte"
  import DatePickerTableCellTrigger from "./date-picker-table-cell-trigger.svelte"
  import DatePickerTableCell from "./date-picker-table-cell.svelte"
  import DatePickerTableRow from "./date-picker-table-row.svelte"
  import DatePickerTable from "./date-picker-table.svelte"

  let { ...props }: DatePickerMonthTableProps = $props()
  const datePicker = DatePicker.useContext()!
</script>

<DatePickerTable columns={4} {...props}>
  <DatePickerTableBody>
    {#each datePicker.api.getMonthsGrid({ columns: 4, format: "short" }) as months (months[0]?.value)}
      <DatePickerTableRow>
        {#each months as month (month.value)}
          <DatePickerTableCell value={month.value}>
            <DatePickerTableCellTrigger>{month.label}</DatePickerTableCellTrigger>
          </DatePickerTableCell>
        {/each}
      </DatePickerTableRow>
    {/each}
  </DatePickerTableBody>
</DatePickerTable>
