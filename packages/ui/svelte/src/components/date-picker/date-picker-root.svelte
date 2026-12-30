<script module lang="ts">
  import { datePicker, type DatePickerVariantProps } from "@isbatak/panda-ds/recipes"
  import type { ComponentProps } from "svelte"
  import { DatePicker } from "./date-picker-parts"

  export type DatePickerRootProps = ComponentProps<typeof DatePicker.Root> &
    DatePickerVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { attachments } from "../../utils/attachments"
  import { provideDateInputVariants, provideDatePickerStyles } from "./date-picker-styles"

  let {
    ref = $bindable(null),
    value = $bindable(),
    open = $bindable(),
    view = $bindable(),
    focusedValue = $bindable(),
    unstyled,
    class: className,
    ...props
  }: DatePickerRootProps = $props()
  const [variantProps, localProps] = $derived(datePicker.splitVariantProps(props))
  const styles = $derived(datePicker(variantProps))
  provideDatePickerStyles(() => styles)
  provideDateInputVariants(() => variantProps)
</script>

<DatePicker.Root
  bind:ref
  bind:value
  bind:open
  bind:view
  bind:focusedValue
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
