<script module lang="ts">
  import { datePicker, type DatePickerVariantProps } from "@isbatak/panda-ds/recipes"
  import type { ComponentProps } from "svelte"
  import { DatePicker } from "./date-picker-parts"

  export type DatePickerRootProviderProps = ComponentProps<typeof DatePicker.RootProvider> &
    DatePickerVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { attachments } from "../../utils/attachments"
  import { provideDateInputVariants, provideDatePickerStyles } from "./date-picker-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: DatePickerRootProviderProps = $props()
  const [variantProps, localProps] = $derived(datePicker.splitVariantProps(props))
  const styles = $derived(datePicker(variantProps))
  provideDatePickerStyles(() => styles)
  provideDateInputVariants(() => variantProps)
</script>

<DatePicker.RootProvider
  bind:ref
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
