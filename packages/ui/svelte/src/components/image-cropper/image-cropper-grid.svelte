<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { ImageCropper } from "./image-cropper-parts"

  export type ImageCropperGridProps = ComponentProps<typeof ImageCropper.Grid> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useImageCropperStyles } from "./image-cropper-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ImageCropperGridProps = $props()
  const styles = useImageCropperStyles()
</script>

<ImageCropper.Grid bind:ref {...props} data-slot="grid" class={[!unstyled && styles().grid, className]} />
