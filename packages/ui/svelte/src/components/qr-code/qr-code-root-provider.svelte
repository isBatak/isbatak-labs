<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { QrCode } from "./qr-code-parts"
  import { qrCode, type QrCodeVariantProps } from "@isbatak/panda-ds/recipes"

  export type QrCodeRootProviderProps = ComponentProps<typeof QrCode.RootProvider> &
    QrCodeVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { provideQrCodeStyles } from "./qr-code-styles"
  import { attachments } from "../../utils/attachments"

  let { ref = $bindable(null), unstyled, class: className, ...props }: QrCodeRootProviderProps = $props()
  const [variantProps, localProps] = $derived(qrCode.splitVariantProps(props))
  const styles = $derived(qrCode(variantProps))
  provideQrCodeStyles(() => styles)
</script>

<QrCode.RootProvider
  bind:ref
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
