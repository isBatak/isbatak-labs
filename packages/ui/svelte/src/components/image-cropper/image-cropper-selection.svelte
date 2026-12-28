<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { ImageCropper } from "./image-cropper-parts"

  export type ImageCropperSelectionProps = ComponentProps<typeof ImageCropper.Selection> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import ImageCropperGrid from "./image-cropper-grid.svelte"
  import ImageCropperHandle from "./image-cropper-handle.svelte"
  import { useImageCropperStyles } from "./image-cropper-styles"

  let { ref = $bindable(null), unstyled, class: className, children, ...props }: ImageCropperSelectionProps = $props()
  const styles = useImageCropperStyles()
</script>

<ImageCropper.Selection bind:ref {...props} data-slot="selection" class={[!unstyled && styles().selection, className]}>
  {#if children}
    {@render children()}
  {:else}
    <ImageCropperHandle placement="nw" />
    <ImageCropperHandle placement="n" />
    <ImageCropperHandle placement="ne" />
    <ImageCropperHandle placement="e" />
    <ImageCropperHandle placement="se" />
    <ImageCropperHandle placement="s" />
    <ImageCropperHandle placement="sw" />
    <ImageCropperHandle placement="w" />
    <ImageCropperGrid axis="horizontal" />
    <ImageCropperGrid axis="vertical" />
  {/if}
</ImageCropper.Selection>
