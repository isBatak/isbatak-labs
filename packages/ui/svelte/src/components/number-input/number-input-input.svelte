<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { NumberInput } from "./number-input-parts"

  export type NumberInputInputProps = ComponentProps<typeof NumberInput.Input> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useNumberInputStyles } from "./number-input-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: NumberInputInputProps = $props()
  const styles = useNumberInputStyles()
</script>

<NumberInput.Input bind:ref {...props} data-slot="input" class={[!unstyled && styles().input, className]} />
