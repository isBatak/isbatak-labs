<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { SignaturePad } from "./signature-pad-parts"
  import { signaturePad, type SignaturePadVariantProps } from "@isbatak/panda-ds/recipes"

  export type SignaturePadRootProviderProps = ComponentProps<typeof SignaturePad.RootProvider> &
    SignaturePadVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { provideSignaturePadStyles } from "./signature-pad-styles"
  import { attachments } from "../../utils/attachments"

  let { ref = $bindable(null), unstyled, class: className, ...props }: SignaturePadRootProviderProps = $props()
  const [variantProps, localProps] = $derived(signaturePad.splitVariantProps(props))
  const styles = $derived(signaturePad(variantProps))
  provideSignaturePadStyles(() => styles)
</script>

<SignaturePad.RootProvider
  bind:ref
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
