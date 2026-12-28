<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { ImageCropper } from "./image-cropper-parts"

  export type ImageCropperViewportProps = ComponentProps<typeof ImageCropper.Viewport> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useImageCropperStyles } from "./image-cropper-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ImageCropperViewportProps = $props()
  const styles = useImageCropperStyles()
</script>

<ImageCropper.Viewport bind:ref {...props} data-slot="viewport" class={[!unstyled && styles().viewport, className]} />
