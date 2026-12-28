<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { DateInput } from "./date-input-parts"
  import { dateInput, type DateInputVariantProps } from "@isbatak/panda-ds/recipes"

  export type DateInputRootProps = ComponentProps<typeof DateInput.Root> &
    DateInputVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { provideDateInputStyles } from "./date-input-styles"
  import { attachments } from "../../utils/attachments"

  let {
    ref = $bindable(null),
    value = $bindable(),
    unstyled,
    class: className,
    ...props
  }: DateInputRootProps = $props()
  const [variantProps, localProps] = $derived(dateInput.splitVariantProps(props))
  const styles = $derived(dateInput(variantProps))
  provideDateInputStyles(() => styles)
</script>

<DateInput.Root
  bind:ref
  bind:value
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
