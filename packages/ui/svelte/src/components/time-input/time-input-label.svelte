<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { TimeField } from "./time-input-parts"

  export type TimeInputLabelProps = ComponentProps<typeof TimeField.Label> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useTimeInputStyles } from "./time-input-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: TimeInputLabelProps = $props()
  const styles = useTimeInputStyles()
</script>

<TimeField.Label bind:ref  {...props}  data-slot="label" class={[!unstyled && styles().label, className]} />
