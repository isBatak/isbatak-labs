<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { NumberInput } from "../number-input/number-input-parts"
  import { numberStepperInput, type NumberStepperInputVariantProps } from "@isbatak/panda-ds/recipes"

  export type NumberStepperInputRootProviderProps = ComponentProps<typeof NumberInput.RootProvider> &
    NumberStepperInputVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { provideNumberStepperInputStyles } from "./number-stepper-input-styles"
  import { attachments } from "../../utils/attachments"

  let { ref = $bindable(null), unstyled, class: className, ...props }: NumberStepperInputRootProviderProps = $props()
  const [variantProps, localProps] = $derived(numberStepperInput.splitVariantProps(props))
  const styles = $derived(numberStepperInput(variantProps))
  provideNumberStepperInputStyles(() => styles)
</script>

<NumberInput.RootProvider
  bind:ref
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
