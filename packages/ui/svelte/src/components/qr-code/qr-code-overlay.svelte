<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { QrCode } from "./qr-code-parts"

  export type QrCodeOverlayProps = ComponentProps<typeof QrCode.Overlay> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useQrCodeStyles } from "./qr-code-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: QrCodeOverlayProps = $props()
  const styles = useQrCodeStyles()
</script>

<QrCode.Overlay bind:ref {...props} data-slot="overlay" class={[!unstyled && styles().overlay, className]} />
