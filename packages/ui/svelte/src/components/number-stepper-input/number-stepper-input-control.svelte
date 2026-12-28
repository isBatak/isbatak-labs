<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { NumberInput } from "../number-input/number-input-parts"

  export type NumberStepperInputControlProps = ComponentProps<typeof NumberInput.Control> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useNumberStepperInputStyles } from "./number-stepper-input-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: NumberStepperInputControlProps = $props()
  const styles = useNumberStepperInputStyles()
</script>

<NumberInput.Control bind:ref {...props} data-slot="control" class={[!unstyled && styles().control, className]} />
