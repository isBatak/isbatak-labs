<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { FileUpload } from "./file-upload-parts"

  export type FileUploadDropzoneProps = ComponentProps<typeof FileUpload.Dropzone> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useFileUploadStyles } from "./file-upload-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: FileUploadDropzoneProps = $props()
  const styles = useFileUploadStyles()
</script>

<FileUpload.Dropzone bind:ref {...props} data-slot="dropzone" class={[!unstyled && styles().dropzone, className]} />
