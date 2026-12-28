<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { NumberInput } from "./number-input-parts"

  export type NumberInputLabelProps = ComponentProps<typeof NumberInput.Label> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useNumberInputStyles } from "./number-input-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: NumberInputLabelProps = $props()
  const styles = useNumberInputStyles()
</script>

<NumberInput.Label bind:ref {...props} data-slot="label" class={[!unstyled && styles().label, className]} />
