<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { QrCode } from "./qr-code-parts"
  import { qrCode, type QrCodeVariantProps } from "@isbatak/panda-ds/recipes"

  export type QrCodeRootProps = ComponentProps<typeof QrCode.Root> &
    QrCodeVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { provideQrCodeStyles } from "./qr-code-styles"
  import { attachments } from "../../utils/attachments"

  let { ref = $bindable(null), value = $bindable(), unstyled, class: className, ...props }: QrCodeRootProps = $props()
  const [variantProps, localProps] = $derived(qrCode.splitVariantProps(props))
  const styles = $derived(qrCode(variantProps))
  provideQrCodeStyles(() => styles)
</script>

<QrCode.Root
  bind:ref
  bind:value
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
