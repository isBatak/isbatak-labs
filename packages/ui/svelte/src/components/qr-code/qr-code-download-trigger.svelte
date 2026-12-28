<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { QrCode } from "./qr-code-parts"

  export type QrCodeDownloadTriggerProps = ComponentProps<typeof QrCode.DownloadTrigger> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useQrCodeStyles } from "./qr-code-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: QrCodeDownloadTriggerProps = $props()
  const styles = useQrCodeStyles()
</script>

<QrCode.DownloadTrigger
  bind:ref
  {...props}
  data-slot="download-trigger"
  class={[!unstyled && styles().downloadTrigger, className]}
/>
