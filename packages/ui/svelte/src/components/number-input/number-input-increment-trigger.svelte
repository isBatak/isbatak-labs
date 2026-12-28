<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { NumberInput } from "./number-input-parts"

  export type NumberInputIncrementTriggerProps = ComponentProps<typeof NumberInput.IncrementTrigger> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useNumberInputStyles } from "./number-input-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: NumberInputIncrementTriggerProps = $props()
  const styles = useNumberInputStyles()
</script>

<NumberInput.IncrementTrigger
  bind:ref
  {...props}
  data-slot="incrementTrigger"
  class={[!unstyled && styles().incrementTrigger, className]}
/>
