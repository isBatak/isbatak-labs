<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { SignaturePad } from "./signature-pad-parts"

  export type SignaturePadLabelProps = ComponentProps<typeof SignaturePad.Label> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useSignaturePadStyles } from "./signature-pad-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: SignaturePadLabelProps = $props()
  const styles = useSignaturePadStyles()
</script>

<SignaturePad.Label bind:ref {...props} data-slot="label" class={[!unstyled && styles().label, className]} />
