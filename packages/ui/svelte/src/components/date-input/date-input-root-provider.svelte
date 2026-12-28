<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { DateInput } from "./date-input-parts"
  import { dateInput, type DateInputVariantProps } from "@isbatak/panda-ds/recipes"

  export type DateInputRootProviderProps = ComponentProps<typeof DateInput.RootProvider> &
    DateInputVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { provideDateInputStyles } from "./date-input-styles"
  import { attachments } from "../../utils/attachments"

  let { unstyled, class: className, ...props }: DateInputRootProviderProps = $props()
  const [variantProps, localProps] = $derived(dateInput.splitVariantProps(props))
  const styles = $derived(dateInput(variantProps))
  provideDateInputStyles(() => styles)
</script>

<DateInput.RootProvider
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
