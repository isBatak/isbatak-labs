<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { ImageCropper } from "./image-cropper-parts"

  export type ImageCropperHandleProps = ComponentProps<typeof ImageCropper.Handle> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useImageCropperStyles } from "./image-cropper-styles"

  let { ref = $bindable(null), unstyled, class: className, children, ...props }: ImageCropperHandleProps = $props()
  const styles = useImageCropperStyles()
</script>

<ImageCropper.Handle bind:ref {...props} data-slot="handle" class={[!unstyled && styles().handle, className]}>
  {#if children}
    {@render children()}
  {:else}
    <div></div>
  {/if}
</ImageCropper.Handle>
