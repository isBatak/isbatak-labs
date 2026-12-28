<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { ImageCropper } from "./image-cropper-parts"

  export type ImageCropperImageProps = ComponentProps<typeof ImageCropper.Image> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useImageCropperStyles } from "./image-cropper-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ImageCropperImageProps = $props()
  const styles = useImageCropperStyles()
</script>

<ImageCropper.Image bind:ref {...props} data-slot="image" class={[!unstyled && styles().image, className]} />
