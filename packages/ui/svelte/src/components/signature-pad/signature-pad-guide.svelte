<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { SignaturePad } from "./signature-pad-parts"

  export type SignaturePadGuideProps = ComponentProps<typeof SignaturePad.Guide> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useSignaturePadStyles } from "./signature-pad-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: SignaturePadGuideProps = $props()
  const styles = useSignaturePadStyles()
</script>

<SignaturePad.Guide bind:ref {...props} data-slot="guide" class={[!unstyled && styles().guide, className]} />
