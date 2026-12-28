<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { ImageCropper } from "./image-cropper-parts"
  import { imageCropper, type ImageCropperVariantProps } from "@isbatak/panda-ds/recipes"

  export type ImageCropperRootProps = ComponentProps<typeof ImageCropper.Root> &
    ImageCropperVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { provideImageCropperStyles } from "./image-cropper-styles"
  import { attachments } from "../../utils/attachments"

  let {
    ref = $bindable(null),
    zoom = $bindable(),
    rotation = $bindable(),
    flip = $bindable(),
    unstyled,
    class: className,
    ...props
  }: ImageCropperRootProps = $props()
  const [variantProps, localProps] = $derived(imageCropper.splitVariantProps(props))
  const styles = $derived(imageCropper(variantProps))
  provideImageCropperStyles(() => styles)
</script>

<ImageCropper.Root
  bind:ref
  bind:zoom
  bind:rotation
  bind:flip
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
