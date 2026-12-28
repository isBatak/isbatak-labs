<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { NumberInput } from "../number-input/number-input-parts"

  export type NumberStepperInputIncrementTriggerProps = ComponentProps<typeof NumberInput.IncrementTrigger> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useNumberStepperInputStyles } from "./number-stepper-input-styles"

  let {
    ref = $bindable(null),
    unstyled,
    class: className,
    ...props
  }: NumberStepperInputIncrementTriggerProps = $props()
  const styles = useNumberStepperInputStyles()
</script>

<NumberInput.IncrementTrigger
  bind:ref
  {...props}
  data-slot="incrementTrigger"
  class={[!unstyled && styles().incrementTrigger, className]}
/>
