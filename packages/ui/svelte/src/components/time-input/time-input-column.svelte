<script module lang="ts">
  import type { ScrollPickerRootProps } from "../scroll-picker/scroll-picker-root.svelte"
  import type { TimeColumnItem, TimeColumnOptions } from "./time-input-machine"

  export type TimeInputColumnProps = Omit<
    ScrollPickerRootProps<TimeColumnItem>,
    "collection" | "defaultValue" | "onValueChange" | "value"
  > &
    TimeColumnOptions
</script>

<script lang="ts">
  import { createListCollection } from "../collection"
  import { ScrollPicker } from "../scroll-picker"
  import { TimeField } from "./time-input-parts"
  import { useTimeInputStyles } from "./time-input-styles"

  let {
    ref = $bindable(null),
    unit,
    step,
    unstyled,
    class: className,
    children,
    ...props
  }: TimeInputColumnProps = $props()
  const styles = useTimeInputStyles()
  const field = TimeField.useContext()!
  const column = $derived(field.api.getColumn({ unit, step }))
  const collection = $derived(
    createListCollection({ items: column.items, isItemDisabled: (item) => item.disabled }),
  )
</script>

<ScrollPicker.Root
  bind:ref
  size="sm"
  aria-label={column.label}
  disabled={field.api.getRootState().disabled}
  readOnly={field.api.getRootState().readOnly}
  {...props}
  {collection}
  {unstyled}
  value={column.value}
  onValueChange={({ value, reason }) => {
    if (value != null && reason) column.setValue(value)
  }}
  class={[!unstyled && styles().column, className]}
>
  {#if children}{@render children()}{:else}
    <ScrollPicker.Control>
      <ScrollPicker.Indicator />
      <ScrollPicker.Viewport />
    </ScrollPicker.Control>
  {/if}
</ScrollPicker.Root>
