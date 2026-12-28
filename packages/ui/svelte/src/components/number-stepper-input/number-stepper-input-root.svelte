<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { NumberInput } from "../number-input/number-input-parts"
  import { numberStepperInput, type NumberStepperInputVariantProps } from "@isbatak/panda-ds/recipes"

  export type NumberStepperInputRootProps = ComponentProps<typeof NumberInput.Root> &
    NumberStepperInputVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { provideNumberStepperInputStyles } from "./number-stepper-input-styles"
  import { attachments } from "../../utils/attachments"

  let {
    ref = $bindable(null),
    value = $bindable(),
    unstyled,
    class: className,
    ...props
  }: NumberStepperInputRootProps = $props()
  const [variantProps, localProps] = $derived(numberStepperInput.splitVariantProps(props))
  const styles = $derived(numberStepperInput(variantProps))
  provideNumberStepperInputStyles(() => styles)
</script>

<NumberInput.Root
  bind:ref
  bind:value
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
