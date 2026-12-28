<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { ImageCropper } from "./image-cropper-parts"
  import { imageCropper, type ImageCropperVariantProps } from "@isbatak/panda-ds/recipes"

  export type ImageCropperRootProviderProps = ComponentProps<typeof ImageCropper.RootProvider> &
    ImageCropperVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { provideImageCropperStyles } from "./image-cropper-styles"
  import { attachments } from "../../utils/attachments"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ImageCropperRootProviderProps = $props()
  const [variantProps, localProps] = $derived(imageCropper.splitVariantProps(props))
  const styles = $derived(imageCropper(variantProps))
  provideImageCropperStyles(() => styles)
</script>

<ImageCropper.RootProvider
  bind:ref
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
