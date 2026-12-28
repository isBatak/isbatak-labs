<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { DateInput } from "./date-input-parts"

  export type DateInputLabelProps = ComponentProps<typeof DateInput.Label> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useDateInputStyles } from "./date-input-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: DateInputLabelProps = $props()
  const styles = useDateInputStyles()
</script>

<DateInput.Label bind:ref {...props} data-slot="label" class={[!unstyled && styles().label, className]} />
