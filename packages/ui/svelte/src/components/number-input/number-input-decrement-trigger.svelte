<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { NumberInput } from "./number-input-parts"

  export type NumberInputDecrementTriggerProps = ComponentProps<typeof NumberInput.DecrementTrigger> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useNumberInputStyles } from "./number-input-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: NumberInputDecrementTriggerProps = $props()
  const styles = useNumberInputStyles()
</script>

<NumberInput.DecrementTrigger
  bind:ref
  {...props}
  data-slot="decrementTrigger"
  class={[!unstyled && styles().decrementTrigger, className]}
/>
