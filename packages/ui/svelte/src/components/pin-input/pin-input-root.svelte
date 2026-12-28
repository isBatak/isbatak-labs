<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { PinInput } from "./pin-input-parts"
  import { pinInput, type PinInputVariantProps } from "@isbatak/panda-ds/recipes"

  export type PinInputRootProps = ComponentProps<typeof PinInput.Root> &
    PinInputVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { providePinInputStyles } from "./pin-input-styles"
  import { attachments } from "../../utils/attachments"

  let { ref = $bindable(null), value = $bindable(), unstyled, class: className, ...props }: PinInputRootProps = $props()
  const [variantProps, localProps] = $derived(pinInput.splitVariantProps(props))
  const styles = $derived(pinInput(variantProps))
  providePinInputStyles(() => styles)
</script>

<PinInput.Root
  bind:ref
  bind:value
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
