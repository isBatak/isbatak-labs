<script module lang="ts">
  import type { DateInputRootProps } from "../date-input/date-input-root.svelte"

  export type DatePickerDateInputProps = DateInputRootProps
</script>

<script lang="ts">
  import type { DateValue } from "@zag-js/date-picker"
  import { DateInput } from "../date-input"
  import { DatePicker } from "./date-picker-parts"
  import { useDateInputVariants, useDatePickerStyles } from "./date-picker-styles"
  import { createTypedValue } from "./typed-value"

  let {
    ref = $bindable(null),
    unstyled,
    class: className,
    children,
    ...props
  }: DatePickerDateInputProps = $props()
  const styles = useDatePickerStyles()
  const variants = useDateInputVariants()
  const picker = DatePicker.useContext()!
  const toValue = createTypedValue()
  const isRange = $derived(picker.service.prop("selectionMode") === "range")

  function handleValueChange(details: { value: DateValue[] }) {
    const value = toValue(details.value)
    if (value?.length) picker.api.setValue(value)
    else if (value) picker.api.clearValue({ focus: false })
  }
</script>

<DateInput.Root
  bind:ref
  size={variants().size}
  variant={variants().variant}
  locale={picker.service.prop("locale")}
  timeZone={picker.service.prop("timeZone")}
  min={picker.service.prop("min")}
  max={picker.service.prop("max")}
  unavailable={picker.service.prop("unavailable")}
  name={picker.service.prop("name")}
  disabled={picker.api.getInputProps().disabled}
  readOnly={picker.service.prop("readOnly")}
  invalid={picker.service.prop("invalid")}
  required={picker.service.prop("required")}
  selectionMode={isRange ? "range" : "single"}
  ids={{
    label: () => picker.api.getLabelProps().id!,
    hiddenInput: (index) => picker.api.getInputProps({ index }).id!,
  }}
  bind:value={() => picker.api.value, () => {}}
  onValueChange={handleValueChange}
  {...props}
  {unstyled}
  class={[!unstyled && styles().dateInput, className]}
>
  {#if children}{@render children()}{:else}
    <DateInput.Control>
      <DateInput.SegmentGroup index={0}>
        <DateInput.Segments />
      </DateInput.SegmentGroup>
      {#if isRange}
        <DateInput.SegmentGroup index={1}>
          <DateInput.Segments />
        </DateInput.SegmentGroup>
      {/if}
    </DateInput.Control>
    <DateInput.HiddenInput index={0} />
    {#if isRange}
      <DateInput.HiddenInput index={1} />
    {/if}
  {/if}
</DateInput.Root>
