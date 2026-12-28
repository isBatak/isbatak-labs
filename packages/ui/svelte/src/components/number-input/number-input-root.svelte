<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { NumberInput } from "./number-input-parts"
  import { numberInput, type NumberInputVariantProps } from "@isbatak/panda-ds/recipes"

  export type NumberInputRootProps = ComponentProps<typeof NumberInput.Root> &
    NumberInputVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { provideNumberInputStyles } from "./number-input-styles"
  import { attachments } from "../../utils/attachments"

  let {
    ref = $bindable(null),
    value = $bindable(),
    unstyled,
    class: className,
    ...props
  }: NumberInputRootProps = $props()
  const [variantProps, localProps] = $derived(numberInput.splitVariantProps(props))
  const styles = $derived(numberInput(variantProps))
  provideNumberInputStyles(() => styles)
</script>

<NumberInput.Root
  bind:ref
  bind:value
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
