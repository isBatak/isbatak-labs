<script module lang="ts">
  import type { BoxProps } from "../box"

  export type TimeInputIndicatorGroupProps = BoxProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { Box } from "../box"
  import { useTimeInputStyles } from "./time-input-styles"

  let { ref = $bindable(), unstyled, class: className, ...props }: TimeInputIndicatorGroupProps = $props()
  const styles = useTimeInputStyles()
</script>

<Box bind:ref as="div" {...props}  data-slot="indicatorGroup" class={[!unstyled && styles().indicatorGroup, className]} />
