<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { PinInput } from "./pin-input-parts"
  import { pinInput, type PinInputVariantProps } from "@isbatak/panda-ds/recipes"

  export type PinInputRootProviderProps = ComponentProps<typeof PinInput.RootProvider> &
    PinInputVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { providePinInputStyles } from "./pin-input-styles"
  import { attachments } from "../../utils/attachments"

  let { ref = $bindable(null), unstyled, class: className, ...props }: PinInputRootProviderProps = $props()
  const [variantProps, localProps] = $derived(pinInput.splitVariantProps(props))
  const styles = $derived(pinInput(variantProps))
  providePinInputStyles(() => styles)
</script>

<PinInput.RootProvider
  bind:ref
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
