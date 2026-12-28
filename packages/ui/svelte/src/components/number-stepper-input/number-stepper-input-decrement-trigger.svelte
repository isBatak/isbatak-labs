<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { NumberInput } from "../number-input/number-input-parts"

  export type NumberStepperInputDecrementTriggerProps = ComponentProps<typeof NumberInput.DecrementTrigger> & {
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
  }: NumberStepperInputDecrementTriggerProps = $props()
  const styles = useNumberStepperInputStyles()
</script>

<NumberInput.DecrementTrigger
  bind:ref
  {...props}
  data-slot="decrementTrigger"
  class={[!unstyled && styles().decrementTrigger, className]}
/>
