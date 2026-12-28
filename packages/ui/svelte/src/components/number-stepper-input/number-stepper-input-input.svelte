<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { NumberInput } from "../number-input/number-input-parts"

  export type NumberStepperInputInputProps = ComponentProps<typeof NumberInput.Input> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useNumberStepperInputStyles } from "./number-stepper-input-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: NumberStepperInputInputProps = $props()
  const styles = useNumberStepperInputStyles()
</script>

<NumberInput.Input bind:ref {...props} data-slot="input" class={[!unstyled && styles().input, className]} />
