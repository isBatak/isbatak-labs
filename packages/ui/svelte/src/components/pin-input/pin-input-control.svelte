<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { PinInput } from "./pin-input-parts"

  export type PinInputControlProps = ComponentProps<typeof PinInput.Control> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { usePinInputStyles } from "./pin-input-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: PinInputControlProps = $props()
  const styles = usePinInputStyles()
</script>

<PinInput.Control bind:ref {...props} data-slot="control" class={[!unstyled && styles().control, className]} />
