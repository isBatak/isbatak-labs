<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { SignaturePad } from "./signature-pad-parts"

  export type SignaturePadControlProps = ComponentProps<typeof SignaturePad.Control> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useSignaturePadStyles } from "./signature-pad-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: SignaturePadControlProps = $props()
  const styles = useSignaturePadStyles()
</script>

<SignaturePad.Control bind:ref {...props} data-slot="control" class={[!unstyled && styles().control, className]} />
