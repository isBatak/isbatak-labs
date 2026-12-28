<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { FileUpload } from "./file-upload-parts"
  import { fileUpload, type FileUploadVariantProps } from "@isbatak/panda-ds/recipes"

  export type FileUploadRootProps = ComponentProps<typeof FileUpload.Root> &
    FileUploadVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { provideFileUploadStyles } from "./file-upload-styles"
  import { attachments } from "../../utils/attachments"

  let {
    ref = $bindable(null),
    acceptedFiles = $bindable(),
    unstyled,
    class: className,
    ...props
  }: FileUploadRootProps = $props()
  const [variantProps, localProps] = $derived(fileUpload.splitVariantProps(props))
  const styles = $derived(fileUpload(variantProps))
  provideFileUploadStyles(() => styles)
</script>

<FileUpload.Root
  bind:ref
  bind:acceptedFiles
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
