<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { NumberInput } from "../number-input/number-input-parts"

  export type NumberStepperInputLabelProps = ComponentProps<typeof NumberInput.Label> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useNumberStepperInputStyles } from "./number-stepper-input-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: NumberStepperInputLabelProps = $props()
  const styles = useNumberStepperInputStyles()
</script>

<NumberInput.Label bind:ref {...props} data-slot="label" class={[!unstyled && styles().label, className]} />
