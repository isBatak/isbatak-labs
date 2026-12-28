<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { QrCode } from "./qr-code-parts"

  export type QrCodePatternProps = ComponentProps<typeof QrCode.Pattern> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useQrCodeStyles } from "./qr-code-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: QrCodePatternProps = $props()
  const styles = useQrCodeStyles()
</script>

<QrCode.Pattern bind:ref {...props} data-slot="pattern" class={[!unstyled && styles().pattern, className]} />
