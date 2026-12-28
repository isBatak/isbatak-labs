<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { NumberInput } from "../number-input/number-input-parts"

  export type NumberStepperInputValueTextProps = ComponentProps<typeof NumberInput.ValueText> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useNumberStepperInputStyles } from "./number-stepper-input-styles"

  let {
    ref = $bindable(null),
    unstyled,
    class: className,
    children,
    ...props
  }: NumberStepperInputValueTextProps = $props()
  const styles = useNumberStepperInputStyles()
  const numberInput = NumberInput.useContext()!
</script>

<NumberInput.ValueText bind:ref {...props} data-slot="valueText" class={[!unstyled && styles().valueText, className]}>
  {#if children}{@render children()}{:else}{numberInput.api.formattedValue}{/if}
</NumberInput.ValueText>
