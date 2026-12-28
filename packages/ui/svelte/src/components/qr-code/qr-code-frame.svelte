<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { QrCode } from "./qr-code-parts"

  export type QrCodeFrameProps = ComponentProps<typeof QrCode.Frame> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useQrCodeStyles } from "./qr-code-styles"
  import QrCodePattern from "./qr-code-pattern.svelte"

  let { ref = $bindable(null), unstyled, class: className, children, ...props }: QrCodeFrameProps = $props()
  const styles = useQrCodeStyles()
</script>

<QrCode.Frame bind:ref {...props} data-slot="frame" class={[!unstyled && styles().frame, className]}>
  {#if children}
    {@render children()}
  {:else}
    <QrCodePattern />
  {/if}
</QrCode.Frame>
