<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { DateInput } from "./date-input-parts"

  export type DateInputControlProps = ComponentProps<typeof DateInput.Control> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useDateInputStyles } from "./date-input-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: DateInputControlProps = $props()
  const styles = useDateInputStyles()
</script>

<DateInput.Control bind:ref {...props} data-slot="control" class={[!unstyled && styles().control, className]} />
