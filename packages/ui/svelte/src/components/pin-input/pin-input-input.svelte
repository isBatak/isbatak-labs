<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { PinInput } from "./pin-input-parts"

  export type PinInputInputProps = ComponentProps<typeof PinInput.Input> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { usePinInputStyles } from "./pin-input-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: PinInputInputProps = $props()
  const styles = usePinInputStyles()
</script>

<PinInput.Input
  bind:ref
  placeholder="○"
  {...props}
  data-slot="input"
  class={[!unstyled && styles().input, className]}
/>
