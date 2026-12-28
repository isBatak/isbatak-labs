<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { PinInput } from "./pin-input-parts"

  export type PinInputLabelProps = ComponentProps<typeof PinInput.Label> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { usePinInputStyles } from "./pin-input-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: PinInputLabelProps = $props()
  const styles = usePinInputStyles()
</script>

<PinInput.Label bind:ref {...props} data-slot="label" class={[!unstyled && styles().label, className]} />
