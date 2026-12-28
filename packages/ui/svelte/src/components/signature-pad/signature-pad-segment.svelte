<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { SignaturePad } from "./signature-pad-parts"

  export type SignaturePadSegmentProps = ComponentProps<typeof SignaturePad.Segment> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useSignaturePadStyles } from "./signature-pad-styles"

  let { ref = $bindable(null), unstyled, class: className, children, ...props }: SignaturePadSegmentProps = $props()
  const signaturePad = SignaturePad.useContext()!
  const styles = useSignaturePadStyles()
</script>

<SignaturePad.Segment bind:ref {...props} data-slot="segment" class={[!unstyled && styles().segment, className]}>
  <svelte:element this={"title"} xmlns="http://www.w3.org/2000/svg">Signature</svelte:element>
  {#each signaturePad.api.paths as path, index (index)}
    <path {...signaturePad.api.getSegmentPathProps({ path })} />
  {/each}
  {#if signaturePad.api.currentPath}
    <path {...signaturePad.api.getSegmentPathProps({ path: signaturePad.api.currentPath })} />
  {/if}
  {@render children?.()}
</SignaturePad.Segment>
