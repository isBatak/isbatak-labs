<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { FileUpload } from "./file-upload-parts"
  import { fileUpload, type FileUploadVariantProps } from "@isbatak/panda-ds/recipes"

  export type FileUploadRootProviderProps = ComponentProps<typeof FileUpload.RootProvider> &
    FileUploadVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { provideFileUploadStyles } from "./file-upload-styles"
  import { attachments } from "../../utils/attachments"

  let { ref = $bindable(null), unstyled, class: className, ...props }: FileUploadRootProviderProps = $props()
  const [variantProps, localProps] = $derived(fileUpload.splitVariantProps(props))
  const styles = $derived(fileUpload(variantProps))
  provideFileUploadStyles(() => styles)
</script>

<FileUpload.RootProvider
  bind:ref
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
