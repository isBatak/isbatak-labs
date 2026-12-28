<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { NumberInput } from "./number-input-parts"

  export type NumberInputControlProps = ComponentProps<typeof NumberInput.Control> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useNumberInputStyles } from "./number-input-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: NumberInputControlProps = $props()
  const styles = useNumberInputStyles()
</script>

<NumberInput.Control bind:ref {...props} data-slot="control" class={[!unstyled && styles().control, className]} />
